<template>
  <div
    v-loading="loading"
    class="Log"
  >
    <div class="title">
      <t k="harborConfig.log" />
    </div>
    <div
      v-if="harborServerError"
      class="ml-10 mt-10"
    >
      {{ t('harborConfig.errorInfo') }}
    </div>
    <HarborTable
      v-else
      ref="harborTableRef"
      v-model:search-field="extraSearchFields"
      search
      paging
      :page="page"
      :defaultSelectOption="defaultSelectOption"
      :loading="loading"
      :rows="logs"
      :columns="columns"
      :totalCount="totalCount"
      :subtractHeight="262"
      @page-change="pageChange"
      @input-search="inputSearch"
      @sort-change="sortChange"
    />
  </div>
</template>
<script>
import HarborTable from '@pkg/image-repo/components/table/HarborTable.vue';
import util from '../mixins/util.js';
import loading from '../plugin/loading';

export default {
  components: { HarborTable },
  mixins:     [util],
  props:      {
    apiRequest: {
      type:     Object,
      required: true
    },
    project: {
      type:    Object,
      default: () => {},
    }
  },
  data() {
    return {
      loading:           false,
      page:              1,
      page_size:         10,
      totalCount:        0,
      inputFilter:       [],
      logs:              [],
      sortValue:         '',
      extraSearchFields: 'username',
      harborServerError: false,
    };
  },
  watch: {
    project: {
      immediate: true,
      async handler() {
        await this.fetchLogs();
      }
    }
  },
  computed: {
    columns() {
      return [
        {
          field:  'username',
          title:  this.t('harborConfig.table.username'),
          search: 'username',
          width:  160,
        },
        {
          field: 'resource',
          title: this.t('harborConfig.table.resource'),
        },
        {
          field: 'resource_type',
          title: this.t('harborConfig.table.type'),
        },
        {
          field: 'operation',
          title: this.t('harborConfig.table.operation'),
        },
        {
          field: 'op_time',
          title: this.t('harborConfig.table.timestamp'),
        },
      ];
    },
    defaultSelectOption() {
      return [
        {
          label: this.t('harborConfig.table.username'),
          value: 'username',
        },
        {
          label: this.t('harborConfig.table.resource'),
          value: 'resource',
        },
        {
          label: this.t('harborConfig.table.type'),
          value: 'resource_type',
        },
        {
          label: this.t('harborConfig.table.operation'),
          value: 'operation',
        },
      ];
    }
  },
  methods: {
    async fetchLogs() {
      const params = {};

      if (this.inputFilter?.length > 0 ) {
        this.inputFilter.forEach((item) => {
          params[item.field] = item.value;
        });
      }
      if (this.sortValue !== '') {
        params.sort = this.sortValue;
      }
      this.loading = true;
      try {
        let path = 'audit-logs';
        const harborSysntemInfo = await this.apiRequest.fetchSystemInfo();

        if (harborSysntemInfo.harbor_version) {
          const subPos = harborSysntemInfo.harbor_version.indexOf('-');
          const version = harborSysntemInfo.harbor_version.substring(1, subPos).split('.').map((item) => parseInt(item, 10));
          const useExtsAuditlog = version[0] >= 1 && version[1] >= 13;

          if (useExtsAuditlog) {
            path = 'auditlog-exts';
          }
        }

        const logs = await this.apiRequest.fetchLogsV2({
          page_size: this.page_size,
          page:      this.page,
          ...params
        }, path);

        this.logs = logs?.length ? logs : [];
        this.totalCount = this.getTotalCount(logs) || 0;
        this.loading = false;
        this.harborServerError = false;
      } catch (e) {
        this.harborServerError = true;
        this.loading = false;
      }
    },
    pageChange(record) {
      this.page = record;
      this.fetchLogs();
    },
    inputSearch(record) {
      this.page = 1;
      if (record.length > 0) {
        record[0].field = this.extraSearchFields;
      }
      this.inputFilter = record;
      this.fetchLogs();
    },
    sortChange({ field, order }) {
      if (order) {
        if (order === 'desc') {
          field = `-${ field }`;
        }
        this.sortValue = field;
      } else {
        this.sortValue = '';
      }
      this.fetchLogs();
    },
  },
  directives: { loading }
};
</script>
<style lang="scss" scoped>
.title {
  padding: 10px;
  font-size: 1.5em;
}
</style>
