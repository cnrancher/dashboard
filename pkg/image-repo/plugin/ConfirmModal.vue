<template>
  <div
    v-if="visible"
    class="dialog"
  >
    <div class="dialog-content">
      <div class="dialog-header">
        <h2>{{ t('promptRemove.title') }}</h2>
      </div>
      <div class="dialog-body">
        {{ t('promptRemove.attemptingToRemove', { type }) }}
        <span
          v-for="(name, i) in names"
          :key="name"
        >
          <span
            v-if="i !== 0"
          >
            ,
          </span>
          {{ name }}
        </span>
      </div>
      <div class="dialog-footer">
        <button
          v-loading="loading"
          type="button"
          class="btn role-secondary mr-10"
          :disabled="loading"
          @click="closeDialog"
        >
          {{ t('generic.cancel') }}
        </button>
        <AsyncButton
          mode="delete"
          class="btn bg-error ml-10"
          :disabled="loading"
          @click="onRemoveClick"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { escapeHtml, resourceNames } from '@shell/utils/string';
import AsyncButton from '@shell/components/AsyncButton';
import loading from './loading';

export default {
  name:       'Dialog',
  components: { AsyncButton },
  emits:      ['update:modelValue', 'close', 'removed'],
  props:      {
    modelValue: {
      type:    Boolean,
      default: false,
    },
    type: {
      type:    String,
      default: 'resource',
    },
    propKey: {
      type:    String,
      default: 'name',
    },
    resources: {
      type:     Array,
      required: true,
    },
    removeCallback: {
      type:     Function,
      required: true,
    },
  },
  data() {
    return { loading: false };
  },
  computed: {
    visible: {
      get() {
        return this.modelValue;
      },
      set(v) {
        this.$emit('update:modelValue', v);
      },
    },
    names() {
      return this.resources.map((r) => r[this.propKey]);
    },
  },
  methods: {
    resourceNames,
    escapeHtml,
    closeDialog() {
      this.visible = false;
      this.$emit('close');
    },
    async onRemoveClick() {
      this.loading = true;
      try {
        await this.removeCallback(this.resources.map((r) => r.id));
        this.$emit('removed');
        this.visible = false;
      } catch (err) {
        console.warn('Unable to remove: ', err); // eslint-disable-line no-console
      }
      this.loading = false;
    },
  },
  directives: { loading },
};
</script>

<style lang="scss" scoped>
.dialog {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--overlay-bg);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  z-index: 20;

  .dialog-content {
    background: var(--modal-bg);
    color: var(--body-text);
    border: 1px solid var(--modal-border);
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 10px var(--shadow);
    max-width: 600px;
    width: 100%;
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border);
      padding-bottom: 10px;
      margin-bottom: 10px;
      H2 {
        margin: 0;
      }
    }
    .dialog-body {
      padding: 10px;
      span {
        word-wrap: break-word;
      }
    }
    .dialog-footer {
      display: flex;
      align-items: center;
      padding-bottom: 10px;
      justify-content: flex-end;
    }
  }
}
</style>
