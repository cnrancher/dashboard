<script setup lang="ts">
import { useStore } from 'vuex';
import { useI18n } from '@shell/composables/useI18n';

const { t } = useI18n(useStore());
const range = defineModel<string>('range', { required: true });
const refreshRate = defineModel<string>('refreshRate', { required: true });
const ranges = ['5m', '1h', '6h', '1d', '7d', '30d'];
const intervals = ['5s', '10s', '30s', '1m', '5m', '15m', '30m', '1h', '2h', '1d'];
</script>

<template>
  <div class="dashboard-controls">
    <label>
      <span>{{ t('nav.pvcStates.timeRange') }}</span>
      <select v-model="range">
        <option
          v-for="value in ranges"
          :key="value"
          :value="value"
        >
          {{ t(`generic.units.time.${ value }`) }}
        </option>
      </select>
      <i
        class="icon icon-chevron-down"
        aria-hidden="true"
      />
    </label>
    <label>
      <span>{{ t('nav.pvcStates.refreshInterval') }}</span>
      <select v-model="refreshRate">
        <option
          v-for="value in intervals"
          :key="value"
          :value="value"
        >
          {{ t(`generic.units.time.${ value }`) }}
        </option>
      </select>
      <i
        class="icon icon-chevron-down"
        aria-hidden="true"
      />
    </label>
  </div>
</template>

<style lang="scss" scoped>
.dashboard-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px 16px;

  @container (min-width: 621px) {
    label + label {
      padding-left: 16px;
      border-left: 1px solid var(--border);
    }
  }

  label {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--deemphasized);
    font-size: 13px;
    white-space: nowrap;
  }

  select {
    appearance: none;
    width: auto;
    min-width: 84px;
    height: 32px;
    border-radius: 5px;
    padding: 0 32px 0 12px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
  }

  .icon {
    position: absolute;
    right: 10px;
    color: var(--deemphasized);
    pointer-events: none;
    font-size: 12px;
  }
}
</style>
