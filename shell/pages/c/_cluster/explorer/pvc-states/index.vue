<script>
import GrafanaDashboard from './GrafanaDashboard';
import DashboardControls from './DashboardControls.vue';
import InstallView from './InstallView.vue';
import Masthead from '@shell/components/ResourceList/Masthead';
import Loading from '@shell/components/Loading';
import { CATALOG } from '@shell/config/types';
import { computeDashboardUrl } from '@shell/utils/grafana';
import { mapGetters } from 'vuex';
import { Banner } from '@components/Banner';

const PVC_STATES_URL = '/api/v1/namespaces/cattle-monitoring-system/services/http:rancher-monitoring-grafana:80/proxy/d/pandaria-volumes/pandaria-volumes?kiosk=true&orgId=1';
const PVC_STATES_CHECK_URL = '/api/v1/namespaces/cattle-monitoring-system/services/http:rancher-monitoring-grafana:80/proxy/api/dashboards/uid/pandaria-volumes?kiosk=true&orgId=1';

export default {
  components: {
    Banner,
    GrafanaDashboard,
    DashboardControls,
    Masthead,
    InstallView,
    Loading
  },
  async fetch() {
    const inStore = this.$store.getters['currentProduct'].inStore;

    if (this.$store.getters[`${ inStore }/canList`](CATALOG.APP)) {
      try {
        const res = await this.$store.dispatch(`${ inStore }/find`, { type: CATALOG.APP, id: 'cattle-monitoring-system/rancher-monitoring' });

        this.monitoringVersion = res?.currentVersion;
      } catch (err) {}
    }
  },
  data() {
    return {
      showInstallView:   false,
      grafanaAuthError:  null,
      monitoringVersion: '',
      timer:             null,
      loading:           true,
      graphOptions:      { range: '6h', refreshRate: '30s' }
    };
  },
  computed: {
    ...mapGetters(['prefs/theme']),
    theme() {
      return this['prefs/theme'];
    },
    url() {
      return PVC_STATES_URL;
    },
    computeCheckUrl() {
      const embedUrl = PVC_STATES_CHECK_URL;
      const clusterId = this.$store.getters['currentCluster'].id;
      const params = {};

      return computeDashboardUrl(this.monitoringVersion, embedUrl, clusterId, params, true);
    },
  },
  async mounted() {
    this.loading = true;
    try {
      await this.check();
    } finally {
      this.loading = false;
    }
  },
  beforeUnmount() {
    if (this.timer) {
      clearTimeout(this.timer);
    }
  },
  methods: {
    handleError(e) {
      if (e?._status === 404) {
        this.showInstallView = true;
      }
    },
    async check() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      try {
        const url = this.computeCheckUrl;

        // Grafana authentication failures must not redirect the Rancher session.
        await this.$store.dispatch('management/request', { url, redirectUnauthorized: false });
        this.grafanaAuthError = null;
        this.showInstallView = false;
      } catch (error) {
        if (error?._status === 401 || error?._status === 403) {
          this.grafanaAuthError = error._status;
        } else if (error?._status === 404) {
          this.grafanaAuthError = null;
          this.timer = setTimeout(() => this.check(), 3000);
          this.showInstallView = true;
        }
      }
    }
  },

};
</script>
<template>
  <Loading v-if="loading" />
  <div v-else>
    <Banner
      v-if="grafanaAuthError"
      color="error"
    >
      {{ t('grafanaDashboard.failedToLoad') }} ({{ grafanaAuthError }})
      <button
        type="button"
        class="btn role-link"
        @click="check"
      >
        {{ t('grafanaDashboard.reload') }}
      </button>
    </Banner>
    <InstallView v-else-if="showInstallView" />
    <div
      v-else
      class="pvc-dashboard"
    >
      <Masthead
        class="pvc-toolbar"
        resource="pvc-states"
        :type-display="t('nav.pvcStates.label')"
        :is-creatable="false"
        :is-yaml-creatable="false"
        :show-favorite="false"
      >
        <template #actions>
          <DashboardControls
            v-model:range="graphOptions.range"
            v-model:refresh-rate="graphOptions.refreshRate"
          />
        </template>
      </Masthead>
      <GrafanaDashboard
        class="pvc-content"
        :theme="theme"
        :url="url"
        :refresh-rate="graphOptions.refreshRate"
        :range="graphOptions.range"
        @error="handleError"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.pvc-dashboard {
  container-type: inline-size;
}

.pvc-toolbar.with-subheader {
  position: sticky;
  top: 0;
  z-index: 1;
  grid-template-columns: 1fr auto;
  padding: 12px 16px;
  margin: 0;
  background: var(--sortable-table-row-bg);
}

.pvc-content {
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: clip;
}

@container (max-width: 620px) {
  .pvc-toolbar.with-subheader {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
}
</style>
