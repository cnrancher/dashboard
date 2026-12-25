<script>
import LabeledSelect from '@shell/components/form/LabeledSelect';
import { Table as VxeTable, Column as VxeColumn, VxeUI } from 'vxe-table';
import { addObject } from '@shell/utils/array';
import DropDownMenu from '@pkg/image-repo/components/DropDownMenu.vue';
import paging from './paging';
import filtering from './filtering';
import { find } from 'lodash';
import loading from '../../plugin/loading';
import { mapGetters } from 'vuex';

export default {
  name:   'HarborTable',
  emits:  ['checkbox-change', 'checkbox-all', 'bulk-remove', 'input-search', 'sort-change', 'action', 'update:searchField'],
  mixins: [
    filtering,
    paging,
  ],
  components: {
    LabeledSelect,
    VxeTable,
    VxeColumn,
    DropDownMenu,
  },
  props: {
    loading: {
      type:    Boolean,
      default: false,
    },
    columns: {
      type:    Array,
      default: () => {
        return [];
      },
    },
    rows: {
      type:    Array,
      default: () => {
        return [];
      },
    },
    searchField: {
      type:    String,
      default: null,
    },
    defaultSelectOption: {
      type:    Array,
      default: () => {
        return [];
      },
    },
    sortConfig: {
      type:    Object,
      default: () => {
        return {
          remote:  true,
          trigger: 'cell'
        };
      },
    },
    rowSelection: {
      staticProp: Boolean,
      type:       Boolean,
      default:    false,
    },
    paging: {
      staticProp: Boolean,
      type:       Boolean,
      default:    false,
    },
    autoHide: {
      staticProp: Boolean,
      type:       Boolean,
      default:    false,
    },
    hideSelect: {
      staticProp: Boolean,
      type:       Boolean,
      default:    false,
    },
    pagingLabel: {
      type:    String,
      default: 'harborConfig.pageRange'
    },
    subSearch: {
      type:    String,
      default: ''
    },
    subFields: {
      type:    String,
      default: ''
    },
    rowsPerPage: {
      type:    Number,
      default: 10,
    },
    subtractHeight: {
      type:    Number,
      default: 0,
    },
    totalCount: {
      type:    Number,
      default: 0,
    },
    search: {
      staticProp: Boolean,
      type:       Boolean,
      default:    false,
    },
    enableFrontendPagination: {
      staticProp: Boolean,
      type:       Boolean,
      default:    false,
    },
    disableActionButton: {
      staticProp: Boolean,
      type:       Boolean,
      default:    false,
    },
  },
  data() {
    return {
      selectedRows:             [],
      defaultSelectSearchQuery: '',
      inputSearchQuery:         '',
      minHeight:                0,
      maxHeight:                0,
    };
  },
  watch: {
    totalPages() {
      this.getElementHeight();
    },
    loading() {
      this.selectedRows = [];
    },
    theme: {
      handler(theme) {
        VxeUI.setTheme(theme);
      },
      immediate: true
    },
  },
  mounted() {
    // Set initial value;
    this.getElementHeight();
    if (this.defaultSelectOption?.length > 0) {
      this.defaultSelectSearchQuery = this.defaultSelectOption[0].value;
    }
    window.addEventListener('resize', this.getElementHeight);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.getElementHeight);
  },
  methods: {
    getElementHeight() {
      const screenHeight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;

      const finalHeight = Math.max(160, screenHeight - this.subtractHeight - (this.paging && this.totalPages > 1 ? 32 : 0));

      if (this.autoHide) {
        this.minHeight = 80;
        this.maxHeight = 3000;

        return ;
      }
      this.minHeight = finalHeight;
      this.maxHeight = finalHeight;
    },
    selectChangeEvent(rows) {
      this.$emit('checkbox-change', rows.records);
      this.selectedRows = rows.records;
    },
    selectAllChangeEvent(rows) {
      this.$emit('checkbox-all', rows.records);
      this.selectedRows = rows.records;
    },
    remove() {
      this.$emit('bulk-remove', this.selectedRows);
    },
    handleEnterKey() {
      if (this.enableFrontendPagination) {
        this.searchQuery = this.inputSearchQuery;
      } else {
        this.$emit('input-search', this.getCurrentFilterFields());
      }
    },
    getCurrentFilterFields(extraSearchFields) {
      const fields = [];

      (this.columns || []).forEach((column) => {
        const field = column.search;

        if ( field ) {
          if ( typeof field === 'string' ) {
            addObject(fields, field);
          }
        }
      });
      let filterFields = [];

      if (this.inputSearchQuery) {
        filterFields = fields.map((field) => {
          return {
            field,
            value: this.inputSearchQuery,
          };
        });
      }

      if (this.defaultSelectSearchQuery !== '') {
        const defaultOption = find(this.defaultSelectOption, (f) => {
          return f.value === this.defaultSelectSearchQuery;
        });

        if (defaultOption?.filterKey) {
          const filterKey = defaultOption?.filterKey;

          filterFields.push(
            {
              field: filterKey,
              value: this.defaultSelectSearchQuery
            }
          );
        }
      }

      return filterFields;
    },
    handleSelectChange(value) {
      if (this.searchField !== null) {
        this.$emit('update:searchField', value);

        return;
      }
      this.defaultSelectSearchQuery = value;
      this.$emit('input-search', this.getCurrentFilterFields());
    },
    sortChangeEvent(record) {
      this.$emit('sort-change', record);
    },
    clearSearch() {
      if (this.defaultSelectOption?.length > 0) {
        this.defaultSelectSearchQuery = this.defaultSelectOption[0].value;
      }
      this.inputSearchQuery = '';
      this.$emit('input-search', this.getCurrentFilterFields());
    }
  },
  computed: {
    ...mapGetters({ theme: 'prefs/theme' }),
    disableBulkActions() {
      return this.selectedRows.length === 0 || this.disableActionButton;
    },
  },
  directives: { loading }
};
</script>

<template>
  <div
    ref="harborTable"
    class="harbor-cn"
  >
    <div class="table-content">
      <div class="table-actions">
        <div class="table-actions-l">
          <span
            v-if="!rowSelection || !selectedRows.length"
            class="result-count"
          >
            {{ t('harborConfig.resultCount', { count: enableFrontendPagination ? filteredRows.length : totalCount }) }}
          </span>
          <span
            v-else
            class="result-count"
          >
            {{ t('harborConfig.selectedCount', { count: selectedRows.length }) }}
          </span>
          <button
            v-if="rowSelection && selectedRows.length"
            type="button"
            :disabled="disableBulkActions"
            class="bulk-delete"
            @click="remove"
          >
            <i class="icon icon-trash" />
            <span>{{ t('imageRepoSection.projectsPage.delete') }}</span>
          </button>
          <slot name="options" />
        </div>
        <div class="table-slot">
          <slot name="default">
            <LabeledSelect
              v-if="!hideSelect && defaultSelectOption.length"
              :value="searchField ?? defaultSelectSearchQuery"
              class="harbor-filter"
              size="medium"
              :options="defaultSelectOption"
              :searchable="false"
              :clearable="false"
              @update:value="handleSelectChange"
            >
              <template #option="{ label, value }">
                <span class="harbor-filter-option">
                  {{ label }}
                  <i
                    v-if="value === (searchField ?? defaultSelectSearchQuery)"
                    class="icon icon-checkmark"
                    aria-hidden="true"
                  />
                </span>
              </template>
            </LabeledSelect>
          </slot>
          <div
            v-if="search"
            class="table-search"
          >
            <input
              ref="searchQuery"
              v-model="inputSearchQuery"
              type="search"
              class="input-sm search-box"
              :aria-label="t('sortableTable.search')"
              :placeholder="t('sortableTable.search')"
              @keyup.enter="handleEnterKey"
            >
            <button
              type="button"
              class="search-button"
              :aria-label="t('sortableTable.search')"
              @click="handleEnterKey"
            >
              <i class="icon icon-search" />
            </button>
          </div>
          <slot name="toolbar" />
        </div>
      </div>
      <div v-loading="loading">
        <VxeTable
          :class="{ 'fit-content-height': autoHide, 'has-paging': paging && totalPages > 1 }"
          :empty-text="t('sortableTable.noRows')"
          :row-config="{isHover: true}"
          :header-cell-config="{ height: 42 }"
          :cell-config="{ minHeight: 54 }"
          :checkbox-config="{ highlight: true }"
          :sort-config="sortConfig"
          :data="pagedRows"
          :scroll-y="{enabled: false}"
          :min-height="minHeight"
          :max-height="maxHeight"
          @sort-change="sortChangeEvent"
          @checkbox-change="selectChangeEvent"
          @checkbox-all="selectAllChangeEvent"
        >
          <vxe-column
            v-if="rowSelection"
            type="checkbox"
            width="44"
          />
          <VxeColumn
            v-for="th in columns"
            :key="th.field"
            :field="th.field"
            :title="th.title"
            :sortable="th.sortable"
            :width="th.width"
            :min-width="th.minWidth"
          >
            <template
              #default="{row}"
            >
              <DropDownMenu
                v-if="th.action"
                :options="th.action.options"
                :currentRow="row"
                @custom-event="(record) => {
                  $emit('action', record, row);
                }"
              />
              <slot
                v-else-if="th.slot"
                :name="th.field"
                :row="row"
              />
              <div
                v-else
              >
                {{ row[th.field] }}
              </div>
            </template>
          </VxeColumn>
        </VxeTable>
      </div>
      <div
        v-if="paging && totalPages > 1"
        class="harbor-paging"
      >
        <button
          type="button"
          class="btn btn-sm role-multi-action"
          :aria-label="t('sortableTable.ariaLabel.firstPageBtn')"
          :disabled="loading || page == 1"
          @click="goToPage('first')"
        >
          <i class="icon icon-chevron-beginning" />
        </button>
        <button
          type="button"
          class="btn btn-sm role-multi-action"
          :aria-label="t('sortableTable.ariaLabel.prevPageBtn')"
          :disabled="loading || page == 1"
          @click="goToPage('prev')"
        >
          <i class="icon icon-chevron-left" />
        </button>
        <span class="page-summary">{{ pagingDisplay }}</span>
        <span class="page-number">{{ page }} / {{ totalPages }}</span>
        <button
          type="button"
          class="btn btn-sm role-multi-action"
          :aria-label="t('sortableTable.ariaLabel.nextPageBtn')"
          :disabled="loading || page == totalPages"
          @click="goToPage('next')"
        >
          <i class="icon icon-chevron-right" />
        </button>
        <button
          type="button"
          class="btn btn-sm role-multi-action"
          :aria-label="t('sortableTable.ariaLabel.lastPageBtn')"
          :disabled="loading || page == totalPages"
          @click="goToPage('last')"
        >
          <i class="icon icon-chevron-end" />
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
  .harbor-filter-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 32px;
    padding: 0 6px;
  }

  .theme-dark .harbor-cn {
    --harbor-error-color: var(--error-text);
  }

  .harbor-cn {
    --harbor-error-color: var(--error);

    .table-content {
      margin-top: 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--sortable-table-row-bg);

      .table-actions {
        padding: 12px 16px;
        border-bottom: 1px solid var(--border);
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;

        .member-action {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          height: 32px;
          min-height: 0;
          padding: 0 12px;
          font-size: 14px;
          font-weight: 400;
          white-space: nowrap;

          .icon {
            font-size: 14px;
            margin: 0;
          }
        }

        .table-actions-l {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;

          .result-count {
            color: var(--muted);
            font-size: 14px;
            font-variant-numeric: tabular-nums;
          }

          .bulk-delete {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            min-height: 0;
            height: 32px;
            padding: 0 10px;
            border: 1px solid color-mix(in srgb, var(--harbor-error-color) 45%, transparent);
            border-radius: 4px;
            color: var(--harbor-error-color);
            background: transparent;
            font-size: 14px;
            font-weight: 400;
            line-height: 1;
            cursor: pointer;

            &:hover:not(:disabled) {
              background: color-mix(in srgb, var(--harbor-error-color) 8%, transparent);
              border-color: var(--harbor-error-color);
            }

            &:disabled {
              border-color: var(--border);
              color: var(--muted);
              cursor: not-allowed;
            }

            .icon {
              font-size: 14px;
              line-height: 1;
            }
          }
        }

        .table-slot {
          flex: 1 1 320px;
          justify-content: flex-end;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          min-width: 0;

          .harbor-filter {
            width: 156px;
            max-width: 100%;
          }

          .table-search {
            position: relative;
            flex: 1 1 160px;
            max-width: 216px;
            min-width: 0;
          }

          .search-box {
            height: 32px;
            width: 100%;
            padding: 0 9px 0 31px;
            font-size: 14px;
            line-height: 30px;
            border-radius: 5px;
            border-color: color-mix(in srgb, var(--muted) 55%, var(--border));

            &:hover {
              border-color: var(--muted);
            }

            &:focus {
              border-color: var(--active);
              box-shadow: 0 0 0 2px color-mix(in srgb, var(--active) 12%, transparent);
            }

            &::placeholder {
              color: var(--muted);
            }
          }

          .search-button {
            position: absolute;
            color: var(--muted);
            left: 1px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 0;
            min-width: 0;
            top: 1px;
            width: 30px;
            height: 30px;
            padding: 0;
            border: none;
            background: transparent;
            cursor: pointer;

            .icon {
              font-size: 14px;
              line-height: 1;
            }

            &:hover {
              color: var(--active);
            }
          }
        }
      }

      .harbor-paging {
        // Share the last pixel of the table so adjacent dividers form a single line.
        position: relative;
        margin-top: -1px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding: 8px 16px;
        gap: 4px;
        border-top: 1px solid var(--border);
        font-variant-numeric: tabular-nums;

        .page-summary {
          order: -1;
          margin-right: auto;
          color: var(--muted);
        }

        .page-number {
          padding: 0 8px;
          white-space: nowrap;
        }

        button {
          width: 30px;
          height: 30px;
          min-height: 0;
          padding: 0;
          border: none;
          background: transparent;
          color: var(--active);

          &:disabled {
            background: transparent;
            color: var(--muted);
            opacity: .45;
          }

          &:hover:not(:disabled) {
            background: var(--sortable-table-hover-bg);
          }
        }
      }

      .vxe-table--render-default {
        --vxe-ui-font-color: var(--body-text);
        --vxe-ui-font-primary-color: var(--active);
        --vxe-ui-font-lighten-color: var(--deemphasized);
        --vxe-ui-input-border-color: var(--input-border);
        --vxe-ui-input-disabled-color: var(--input-disabled-text);
        --vxe-ui-layout-background-color: var(--sortable-table-row-bg);
        --vxe-ui-table-header-background-color: var(--sortable-table-header-bg);
        --vxe-ui-table-header-font-color: var(--body-text);
        --vxe-ui-table-row-hover-background-color: var(--sortable-table-hover-bg);
        --vxe-ui-table-border-color: var(--border);
        --vxe-ui-table-row-checkbox-checked-background-color: var(--sortable-table-selected-bg);
        --vxe-ui-table-row-hover-checkbox-checked-background-color: var(--sortable-table-selected-bg);

        --vxe-ui-table-header-font-weight: 500;

        overflow: hidden;

        &:not(.has-paging) {
          border-radius: 0 0 8px 8px;
        }

        .vxe-table--border-line {
          border: none;
        }

        // Only content-sized tables already have the outer border under the last row.
        &.fit-content-height .vxe-body--row:last-child .vxe-body--column {
          background-image: none;
        }

        .project-access {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 13px;
          background: var(--sortable-table-header-bg);
          color: var(--body-text);

          &.is-public {
            color: var(--on-tertiary);
            background: var(--tertiary);
          }

          .icon {
            font-size: 13px;
          }
        }

        .vxe-header--column,
        .vxe-body--column {
          padding: 0;
        }

        .vxe-cell {
          display: flex;
          align-items: center;
          white-space: unset !important;
        }

        .vxe-header--column .vxe-cell {
          padding: 6px 10px;
        }

        .vxe-body--column .vxe-cell {
          padding: 8px 10px;
        }

        .vxe-cell--checkbox {
          margin-left: 6px;
        }

        .vxe-checkbox--icon {
          font-size: 1.2em;
        }
      }
    }
  }
</style>
