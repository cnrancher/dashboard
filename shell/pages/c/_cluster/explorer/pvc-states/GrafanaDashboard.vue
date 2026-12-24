<script>
import Loading from '@shell/components/Loading';
import { Banner } from '@components/Banner';
import { computeDashboardUrl } from '@shell/utils/grafana';
import { CATALOG } from '@shell/config/types';

export default {
  components: { Banner, Loading },
  props:      {
    url: {
      type:     String,
      required: true,
    },
    vars: {
      type:    Object,
      default: () => ({})
    },
    range: {
      type:    String,
      default: null
    },
    refreshRate: {
      type:    String,
      default: null
    },
    // change the grafana url prefix for local clusters in certain monitoring versions
    // project monitoring (projectHelmCharts) supply a grafana url that never needs to be modified in this way
    modifyPrefix: {
      type:    Boolean,
      default: true
    },
    theme: {
      type:    String,
      default: 'dark'
    }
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
      loading:           true,
      error:             false,
      height:            null,
      observer:          null,
      resizeObserver:    null,
      observedView:      null,
      animationFrame:    null,
      errorTimer:        null,
      monitoringVersion: ''
    };
  },
  computed: {
    currentUrl() {
      return this.computeUrl();
    }
  },
  watch: {
    currentUrl() {
      this.startLoading();
    }
  },
  beforeUnmount() {
    this.stopWatching();
  },
  methods: {
    stopWatching() {
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
      this.observedView = null;
      this.observer?.disconnect();
      this.observer = null;
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
      clearTimeout(this.errorTimer);
    },
    startLoading() {
      this.stopWatching();
      this.loading = true;
      this.error = false;
    },
    onFrameLoad() {
      this.stopWatching();
      // Collapsing all rows removes panels without navigating the iframe.
      this.loading = false;
      const doc = this.$refs.frame.contentDocument;

      if (!doc?.body) {
        this.showError();

        return;
      }

      this.injectCss(doc);
      this.observer = new MutationObserver(() => this.scheduleLayout(doc));
      this.observer.observe(doc.body, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class']
      });
      this.updateLayout(doc);
    },
    scheduleLayout(doc) {
      // Changing iframe height during ResizeObserver delivery can trigger another resize.
      if (this.animationFrame !== null || this.$refs.frame?.contentDocument !== doc) {
        return;
      }

      this.animationFrame = requestAnimationFrame(() => {
        this.animationFrame = null;
        if (this.$refs.frame?.contentDocument === doc) {
          this.updateLayout(doc);
        }
      });
    },
    showError() {
      this.stopWatching();
      this.error = true;
      this.errorTimer = setTimeout(this.reload, 45000);
    },
    updateLayout(doc) {
      const message = doc.querySelector('pre')?.textContent || '';

      if (doc.querySelector('.alert-error, .panel-info-corner--error') ||
        /"status"\s*:\s*"Failure"|"code"\s*:\s*404/.test(message) ||
        /^50[234]\b/.test(doc.title)) {
        this.showError();

        return;
      }

      // Grafana includes the dashboard padding and footer in its main view.
      const rows = doc.querySelectorAll('.dashboard-row-wrapper');
      const view = rows.length ? doc.querySelector('.main-view--chrome-hidden') : null;

      if (this.observedView !== view) {
        this.resizeObserver?.disconnect();
        this.observedView = view;
        if (view) {
          this.resizeObserver = new ResizeObserver(() => this.scheduleLayout(doc));
          this.resizeObserver.observe(view);
        }
      }

      const height = view?.offsetHeight;

      if (height) {
        if (this.height !== height) {
          this.height = height;
        }

        return;
      }

      if (rows.length) {
        this.height = Array.from(rows).reduce((total, row) => total + row.offsetHeight + 8, 46);
      } else {
        const grid = doc.querySelector('.react-grid-layout');

        this.height = grid?.offsetHeight ? grid.offsetHeight + 32 : null;
      }
    },
    computeFromTo() {
      return {
        from: `now-${ this.range }`,
        to:   `now`
      };
    },
    computeUrl() {
      const embedUrl = this.url;
      const clusterId = this.$store.getters['currentCluster'].id;
      const params = this.computeParams();

      return computeDashboardUrl(this.monitoringVersion, embedUrl, clusterId, params, this.modifyPrefix);
    },
    computeParams() {
      const params = {};
      const fromTo = this.computeFromTo();

      if (fromTo.from) {
        params.from = fromTo.from;
      }

      if (fromTo.to) {
        params.to = fromTo.to;
      }

      if (this.refreshRate) {
        params.refresh = this.refreshRate;
      }

      if (Object.keys(this.vars).length > 0) {
        Object.entries(this.vars).forEach((entry) => {
          const paramName = `var-${ entry[0] }`;

          params[paramName] = entry[1];
        });
      }

      params.theme = this.theme;

      return params;
    },
    reload() {
      this.startLoading();
      this.$refs.frame.contentWindow.location.reload();
    },
    injectCss(graphDocument) {
      const style = graphDocument.createElement('style');
      const theme = getComputedStyle(this.$refs.frame);

      // The iframe has a separate document and cannot inherit Rancher's theme.
      for (const token of ['body-bg', 'body-text', 'border', 'border-radius-md', 'sortable-table-header-bg', 'sortable-table-hover-bg', 'success', 'warning', 'error', 'info', 'deemphasized']) {
        graphDocument.documentElement.style.setProperty(`--pvc-${ token }`, theme.getPropertyValue(`--${ token }`));
      }

      style.textContent = `
        .main-view--chrome-hidden:has(.dashboard-row-wrapper),
        .main-view--chrome-hidden [class$="-page-wrapper"]:has(.dashboard-row-wrapper) {
          flex: none !important;
          min-height: 0 !important;
          height: max-content !important;
        }

        .grafana-app .panel-container, .grafana-app [class$="-panel-container"] {
          background-color: var(--pvc-body-bg);
          border: 1px solid var(--pvc-border);
          border-radius: var(--pvc-border-radius-md);
          box-shadow: none;
        }

        .dashboard-row-header {
          gap: 12px;
        }

        .dashboard-row-header::after {
          content: "";
          flex: 1;
          border-top: 1px solid var(--pvc-border);
        }

        .dashboard-row-header button, .grafana-app [class$="-panel-title"] h2 {
          color: var(--pvc-body-text);
          font-weight: 600;
        }

        .dashboard-row-header + div {
          margin-left: 0;
          padding-left: 0;
          border-left: none;
        }

        .dashboard-row-header + div::before {
          display: none;
        }

        /* Let the stat cards share one row and keep charts and tables full width. */
        .dashboard-row-wrapper .react-grid-layout:has([data-testid^="stat-panel-"]) {
          height: auto !important;
        }

        .dashboard-row-wrapper .react-grid-layout:has(> .react-grid-item [data-testid^="stat-panel-"]) {
          display: flex;
          flex-wrap: wrap;
          gap: 16px 0;
          overflow-x: clip;
        }

        .dashboard-row-wrapper .react-grid-layout:has(> .react-grid-item [data-testid^="stat-panel-"]) > .react-grid-item {
          position: relative !important;
          width: auto !important;
          transform: none !important;
          margin: 0;
          flex: 1 1 var(--pvc-card-width, 100%);
          min-width: 0;
          transition: none;
        }

        .dashboard-row-wrapper .react-grid-item:has([data-testid^="stat-panel-"]) {
          --pvc-card-width: 150px;
          height: 88px !important;
        }

        [data-testid^="stat-panel-"] [class$="-panel-container"] {
          border: 0;
          border-radius: 0;
        }

        .react-grid-item:has([data-testid^="stat-panel-"]) + .react-grid-item:has([data-testid^="stat-panel-"])::before {
          position: absolute;
          inset: 8px auto 8px -1px;
          z-index: 1;
          content: "";
          border-left: 1px solid var(--pvc-border);
        }

        [data-testid^="stat-panel-"] [class$="-panel-title"] {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          max-width: calc(100% - 32px);
        }

        [data-testid^="timeseries-panel-"] [class$="-panel-header"],
        [data-testid^="table-panel-"] [class$="-panel-header"],
        .rdg [role="columnheader"] {
          background-color: var(--pvc-sortable-table-header-bg);
          border-bottom: 1px solid var(--pvc-border);
        }

        .rdg [role="columnheader"] {
          color: var(--pvc-body-text);
          font-weight: 500;
        }

        .rdg-row:hover .rdg-cell {
          background-color: var(--pvc-sortable-table-hover-bg);
        }

        [data-testid^="stat-panel-"] [class$="-panel-title"] h2 {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }

        [data-testid^="stat-panel-"] h2::before {
          content: "";
          flex: 0 0 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--pvc-status-color, var(--pvc-deemphasized, #78838f));
        }

        [data-testid$="Panel header Bound"] { --pvc-status-color: var(--pvc-success, #008761); }
        [data-testid$="Panel header Available"] { --pvc-status-color: var(--pvc-info, #0075a8); }
        [data-testid$="Panel header Pending"] { --pvc-status-color: var(--pvc-warning, #e5a000); }
        [data-testid$="Panel header Failed"], [data-testid$="Panel header Lost"] {
          --pvc-status-color: var(--pvc-error, #c33);
        }

        .grafana-app .panel-menu-container,
        .grafana-app .panel-title .panel-title-text div {
          display: none;
        }
      `;

      graphDocument.head.appendChild(style);
    }
  }
};
</script>

<template>
  <div class="grafana-graph">
    <Banner
      v-if="error"
      color="error"
    >
      {{ t('grafanaDashboard.failedToLoad') }}
      <button
        type="button"
        class="btn role-link"
        @click="reload"
      >
        {{ t('grafanaDashboard.reload') }}
      </button>
    </Banner>
    <iframe
      v-show="!error"
      ref="frame"
      :title="t('nav.pvcStates.label')"
      :class="{ loading }"
      :style="{ height: height ? height + 'px' : undefined }"
      :src="currentUrl"
      @load="onFrameLoad"
    />
    <Loading
      v-if="loading"
      mode="relative"
    />
  </div>
</template>

<style lang="scss" scoped>
.grafana-graph {
  position: relative;

  iframe {
    display: block;
    width: 100%;
    height: max(320px, calc(100vh - 220px));
    min-height: 120px;
    border: 0;
    border-radius: inherit;

    &.loading {
      visibility: hidden;
    }
  }
}
</style>
