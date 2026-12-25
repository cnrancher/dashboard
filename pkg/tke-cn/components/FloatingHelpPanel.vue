<template>
  <div
    v-if="items.length"
    class="floating-help-panel"
  >
    <v-dropdown
      theme="tke-floating-help"
      popoverBaseClass="v-popper--theme-tke-floating-help"
      placement="top-start"
      :distance="12"
      :skidding="-120"
      :triggers="['click']"
      :auto-hide="false"
      :dispose-timeout="0"
    >
      <button
        type="button"
        class="floating-help-panel__trigger"
        :title="title"
        :aria-label="title"
      >
        <i class="icon icon-warning group-icon" />
      </button>

      <template #popper="{ hide }">
        <div class="floating-help-panel__content error-card">
          <div class="floating-help-panel__header">
            <div class="error-card__title">
              {{ title }}
            </div>
            <button
              type="button"
              class="floating-help-panel__close"
              :aria-label="closeLabel"
              @click="hide()"
            >
              ×
            </button>
          </div>

          <ul class="floating-help-panel__list card__list">
            <li
              v-for="item in items"
              :key="item"
              class="floating-help-panel__item"
            >
              {{ item }}
            </li>
          </ul>
        </div>
      </template>
    </v-dropdown>
  </div>
</template>

<script setup>
import { watchEffect } from 'vue';
import { Dropdown as VDropdown } from 'floating-vue';

const props = defineProps({
  title: {
    type:    String,
    default: 'Help'
  },
  items: {
    type:    Array,
    default: () => []
  },
  closeLabel: {
    type:    String,
    default: 'Close'
  }
});

// 这里只保留数据层逻辑；开关和定位交给 Floating Vue
watchEffect(() => {
  if (!props.items.length) {
    // 这里无需手动 close，v-if 会直接移除整个 dropdown
  }
});
</script>

<style lang="scss" scoped>
.floating-help-panel {
  position: fixed;
  right: 230px;
  bottom: 5px;
  z-index: 1000;
}
.floating-help-panel__trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  font-size: 24px;
  color: var(--tke-error-color, var(--error));
  cursor: pointer;
  background-color: transparent;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.floating-help-panel__trigger:hover {
  box-shadow: 0 4px 14px var(--shadow);
  transform: translateY(-1px);
}
.floating-help-panel__content {
  width: 320px;
  max-height: min(420px, calc(100vh - 32px));
  overflow: hidden;
}
.floating-help-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
}
.floating-help-panel__close {
  flex: 0 0 auto;
  padding: 0px 0px 10px 0px;
  border: none;
  background: transparent;
  color: var(--deemphasized);
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}
.floating-help-panel__close:hover {
  color: var(--body-text);
}
.floating-help-panel__list {
  max-height: 360px;
  margin: 0;
  padding: 12px 16px 12px 32px;
  overflow-y: auto;
}
.floating-help-panel__item {
  font-size: 13px;
  line-height: 1.6;
  word-break: break-word;
}
.floating-help-panel__item + .floating-help-panel__item {
  margin-top: 6px;
}
.error-card {
  margin: 0;
  padding: 12px 16px;
  border-left: 4px solid var(--error);
  border-radius: 8px;
  background: var(--error-banner-bg);
  color: var(--error-banner-text);
}
.error-card__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
}
</style>
<style>
.v-popper--theme-tke-floating-help .v-popper__inner {
  padding: 0 !important;
  border: none !important;
  box-shadow: none !important;
}

.v-popper--theme-tke-floating-help .v-popper__arrow-container {
  display: none !important;
}
</style>
