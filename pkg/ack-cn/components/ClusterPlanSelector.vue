<template>
  <section class="cluster-spec">
    <div class="header">
      <h3 class="title">
        {{ t('ackCn.clusterSpec.title') }}
      </h3>
      <p class="desc">
        {{ t('ackCn.clusterSpec.help') }}
      </p>
    </div>

    <div
      class="cards"
      role="radiogroup"
      :aria-label="t('ackCn.clusterSpec.title')"
    >
      <button
        v-for="opt in normalizedOptions"
        :key="opt.value"
        class="card"
        type="button"
        role="radio"
        :aria-checked="modelValue === opt.value"
        :class="{ selected: modelValue === opt.value, disabled: disabled }"
        :disabled="disabled"
        @click="select(opt.value)"
      >
        <div class="cardTop">
          <div class="cardTitleRow">
            <div class="cardTitle">
              {{ t(opt.label) }}
            </div>
          </div>
          <div
            v-if="opt.pillKey"
            class="pillRow"
          >
            <span class="pill">{{ t(opt.pillKey) }}</span>
          </div>
        </div>
        <div class="cardBody">
          <ul class="features">
            <li
              v-for="(f, idx) in opt.features"
              :key="idx"
              class="feature"
            >
              <span class="featureKey">{{ t(f.key) }}：</span>
              <span class="featureVal">{{ t(f.val) }}</span>
            </li>
          </ul>
        </div>
        <div class="cardFooter">
          <span
            class="link"
            @click.stop="toggleDetails(opt.value)"
          >
            {{ t('ackCn.clusterSpec.viewDetails') }}
            <span
              class="chev"
              :class="{ open: expandedValue === opt.value }"
            >▾</span>
          </span>
          <div
            class="check"
            aria-hidden="true"
          >
            <span
              v-if="modelValue === opt.value"
              class="checkInner"
            >✓</span>
          </div>
        </div>
      </button>
    </div>

    <div class="detailsWrap">
      <div
        v-if="expandedOption"
        class="details"
      >
        <div class="detailsHeader">
          <div class="detailsTitle">
            {{ t('ackCn.clusterSpec.detailsTitle') }}：{{ t(expandedOption.label) }}
          </div>
          <button
            class="closeBtn"
            type="button"
            @click="expandedValue = null"
          >
            {{ t('generic.close') }}
          </button>
        </div>

        <table class="detailsTable">
          <tbody>
            <tr
              v-for="(row, idx) in expandedOption.detailRows"
              :key="idx"
            >
              <th>{{ t(row.key) }}</th>
              <td>{{ t(row.val) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p
        v-if="error"
        class="error"
      >
        {{ error }}
      </p>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
  options:    { type: Array, default: () => [] },
  disabled:   { type: Boolean, default: false },
  error:      { type: String, default: '' },
  intl:       { type: Object, required: true },
});
const emit = defineEmits(['update:modelValue', 'change']);
const expandedValue = ref(null);

// i18n helper
function t(key) {
  if (!key) {
    return '';
  }

  return props.intl ? props.intl(key) : key;
}

function select(v) {
  if (props.disabled) {
    return;
  }
  emit('update:modelValue', v);
  emit('change', v);
}

function toggleDetails(v) {
  expandedValue.value = expandedValue.value === v ? null : v;
}

const normalizedOptions = computed(() => {
  const opts = Array.isArray(props.options) && props.options.length ? props.options : [];

  return opts.map((o) => {
    const isPro = String(o.value).toLowerCase().includes('pro');

    if (isPro) {
      return {
        ...o,
        pillKey:  'ackCn.clusterSpec.pill.production',
        badgeKey: 'ackCn.clusterSpec.badge.recommended',
        features: [
          { key: 'ackCn.clusterSpec.feature.quota', val: 'ackCn.clusterSpec.value.quota.high' },
          { key: 'ackCn.clusterSpec.feature.capability', val: 'ackCn.clusterSpec.value.capability.full' },
          { key: 'ackCn.clusterSpec.feature.support', val: 'ackCn.clusterSpec.value.support.sla' },
        ],
        detailRows: [
          { key: 'ackCn.clusterSpec.detail.scenario', val: 'ackCn.clusterSpec.detailValue.pro.scenario' },
          { key: 'ackCn.clusterSpec.detail.quota', val: 'ackCn.clusterSpec.detailValue.pro.quota' },
          { key: 'ackCn.clusterSpec.detail.capability', val: 'ackCn.clusterSpec.detailValue.pro.capability' },
          { key: 'ackCn.clusterSpec.detail.support', val: 'ackCn.clusterSpec.detailValue.pro.support' },
        ],
      };
    }

    return {
      ...o,
      pillKey:  'ackCn.clusterSpec.pill.devtest',
      badgeKey: '',
      features: [
        { key: 'ackCn.clusterSpec.feature.quota', val: 'ackCn.clusterSpec.value.quota.standard' },
        { key: 'ackCn.clusterSpec.feature.capability', val: 'ackCn.clusterSpec.value.capability.standard' },
        { key: 'ackCn.clusterSpec.feature.support', val: 'ackCn.clusterSpec.value.support.community' },
      ],
      detailRows: [
        { key: 'ackCn.clusterSpec.detail.scenario', val: 'ackCn.clusterSpec.detailValue.standard.scenario' },
        { key: 'ackCn.clusterSpec.detail.quota', val: 'ackCn.clusterSpec.detailValue.standard.quota' },
        { key: 'ackCn.clusterSpec.detail.capability', val: 'ackCn.clusterSpec.detailValue.standard.capability' },
        { key: 'ackCn.clusterSpec.detail.support', val: 'ackCn.clusterSpec.detailValue.standard.support' },
      ],
    };
  });
});

const expandedOption = computed(() => {
  if (!expandedValue.value) {
    return null;
  }

  return normalizedOptions.value.find((x) => x.value === expandedValue.value) || null;
});
</script>

<style lang='scss' scoped>
.cluster-spec {
  padding: 16px;
  color: var(--body-text);
}
.header {
  margin-bottom: 12px;
}
.title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--body-text);
}
.desc {
  margin: 6px 0 0;
  color: var(--deemphasized);
  line-height: 1.6;
  font-size: 13px;
}
.cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 12px;
}
.card {
  text-align: left;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--body-bg);
  cursor: pointer;
  overflow: hidden;
  transition: box-shadow 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
  display: flex;
}
.card:enabled:not(.selected):hover {
  box-shadow: 0 6px 18px var(--shadow);
  border-color: var(--input-border);
}
.card.selected {
  border-color: var(--active);
  box-shadow: 0 8px 22px var(--primary-banner-bg);
}
.card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.cardTop {
  position: relative;
  padding: 16px 24px 12px;
  background: linear-gradient(180deg, var(--primary-light-bg), transparent);
}
.cardTitleRow {
  display: flex;
  align-items: center;
  gap: 10px;
}
.cardTitle {
  font-size: 20px;
  font-weight: 800;
  color: var(--body-text);
}
.pillRow {
  margin-top: 8px;
}
.pill {
  display: inline-flex;
  font-size: 12px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--active);
  color: var(--on-active);
}
.check {
  position: absolute;
  top: 18px;
  right: 14px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 1px solid var(--input-border);
  display: grid;
  place-items: center;
  background: var(--body-bg);
}
.card.selected .check {
  border-color: var(--active);
  background: var(--active);
}
.checkInner {
  color: var(--on-active);
  font-weight: 900;
  line-height: 1;
}
.cardBody {
  flex: 1;
  padding: 12px 16px 8px;
}
.features {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
}
.feature {
  display: flex;
  gap: 6px;
  color: var(--body-text);
  font-size: 13px;
}
.featureKey {
  color: var(--deemphasized);
}
.cardFooter {
  flex: 1;
  position: relative;
  padding: 10px 16px 14px;
}
.link {
  color: var(--active);
  font-weight: 600;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  user-select: none;
}
.chev {
  display: inline-block;
  transition: transform 0.15s ease;
}
.chev.open {
  transform: rotate(180deg);
}
.detailsWrap {
  margin-top: 12px;
}
.details {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px;
}
.detailsHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.detailsTitle {
  font-weight: 800;
  color: var(--body-text);
}
.closeBtn {
  border: 1px solid var(--input-border);
  background: var(--body-bg);
  border-radius: 10px;
  color: var(--body-text);
  padding: 0px 10px;
  cursor: pointer;
}
.closeBtn:hover {
  border-color: var(--active);
}
.detailsTable {
  width: 100%;
  border-collapse: collapse;
}
.detailsTable th,
.detailsTable td {
  text-align: left;
  padding: 10px 8px;
  font-size: 13px;
  border-top: 1px solid var(--border);
}
.detailsTable th {
  width: 140px;
  color: var(--deemphasized);
  font-weight: 600;
}
.error {
  margin-top: 10px;
  color: var(--ack-error-color, var(--error));
  font-size: 12px;
}
</style>
