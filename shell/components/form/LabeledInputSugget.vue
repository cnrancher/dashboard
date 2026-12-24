<script>
import LabeledFormElement from '@shell/mixins/labeled-form-element';
import { LabeledInput } from '@components/Form/LabeledInput';
import { get } from '@shell/utils/object';
import isString from 'lodash/isString';
import { createPopper } from '@popperjs/core';

export default {
  components: { LabeledInput },
  mixins:     [LabeledFormElement],
  emits:      ['update:value', 'onSearch'],
  props:      {
    disabled: {
      type:    Boolean,
      default: false,
    },

    required: {
      type:    Boolean,
      default: false,
    },

    searchable: {
      type:    Boolean,
      default: true,
    },

    taggable: {
      type:    Boolean,
      default: false,
    },

    optionLabel: {
      type:    String,
      default: 'label',
    },

    textLabel: {
      type:    String,
      default: '',
    },

    placeholder: {
      type:    String,
      default: '',
    },

    tooltip: {
      default: null,
      type:    [String, Object],
    },

    // select
    closeOnSelect: {
      default: true,
      type:    Boolean
    },
    buttonLabel: {
      default: '',
      type:    String,
    },
    options: {
      // required: true,
      default: () => [],
      type:    Array,
    },
    optionKey: {
      default: null,
      type:    String,
    },
    selectable: {
      default: (opt) => {
        if ( opt ) {
          if ( opt.disabled || opt.kind === 'group' || opt.kind === 'divider' || opt.loading ) {
            return false;
          }
        }

        return true;
      },
      type: Function
    },
  },

  data() {
    return { dropdownFailed: false };
  },

  errorCaptured(_error, instance) {
    // Keep the text field mounted if the optional suggestion dropdown fails.
    if (instance?.$props?.calculatePosition === this.withPopper) {
      this.dropdownFailed = true;

      return false;
    }
  },

  computed: {
    textValue: {
      get() {
        return this.value;
      },
      set(newVal) {
        this.$emit('update:value', newVal);
      },
    }
  },

  methods: {
    handleDropdown(c) {
      const value = c?.value || c;

      if (!isString(value)) {
        return;
      }

      this.textValue = value;
      this.$emit('onSearch', value);
    },
    withPopper(dropdownList) {
      try {
        return this.positionMenu(dropdownList);
      } catch {
        this.dropdownFailed = true;
      }
    },

    positionMenu(dropdownList) {
      this.$refs.text.focus();
      dropdownList.classList.add('labeled-input-suggest-menu');

      // The menu is appended to the body, so anchor it to the entire field.
      const field = this.$refs.field;

      dropdownList.style.width = `${ field.getBoundingClientRect().width }px`;

      const popper = createPopper(field, dropdownList, {
        placement: this.placement || 'bottom-start',
        modifiers: [
          { name: 'offset', options: { offset: [0, -1] } },
          {
            name:    'menuPlacement',
            enabled: true,
            phase:   'beforeWrite',
            fn({ state }) {
              state.attributes.reference = { 'data-menu-placement': state.placement };
            },
          },
        ],
      });

      return () => popper.destroy();
    },

    change(value) {
      this.$emit('onSearch', value);
    },

    onToggleMouseDown(event) {
      // Focus stays on the text input, so vue-select can't close by blurring its search input.
      if (this.$refs['button-dropdown']?.dropdownOpen) {
        event.preventDefault();
        event.stopPropagation();
        this.closeDropdown();
      }
    },

    closeDropdown() {
      this.$refs['button-dropdown']?.closeSearchOptions?.();
    },

    getOptionLabel(option) {
      if (isString(option)) {
        return option;
      }

      if (this.$attrs['get-option-label']) {
        return this.$attrs['get-option-label'](option);
      }

      if (get(option, this.optionLabel)) {
        if (this.localizedLabel) {
          return this.$store.getters['i18n/t'](get(option, this.optionLabel));
        } else {
          return get(option, this.optionLabel);
        }
      } else {
        return option;
      }
    },
  },
};
</script>

<template>
  <div
    ref="field"
    class="labeled-input-suggest"
  >
    <LabeledInput
      ref="text"
      v-model:value="textValue"
      :class="{ 'suggest-input': !dropdownFailed }"
      :label="textLabel"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :mode="mode"
      :tooltip="tooltip"
      :rules="rules"
      v-bind="$attrs"
      @blur="closeDropdown"
      @update:value="change"
    />
    <v-select
      v-if="!dropdownFailed"
      ref="button-dropdown"
      class="suggest-toggle"
      v-bind="$attrs"
      :no-drop="false"
      :disabled="isView || disabled"
      :append-to-body="true"
      :calculate-position="withPopper"
      :searchable="false"
      :selectable="selectable"
      :clearable="false"
      :close-on-select="closeOnSelect"
      :filterable="false"
      :value="buttonLabel"
      :options="options"
      :get-option-key="
        (opt) => (optionKey ? get(opt, optionKey) : getOptionLabel(opt))
      "
      :get-option-label="(opt) => getOptionLabel(opt)"
      @mousedown.capture="onToggleMouseDown"
      @update:modelValue="handleDropdown"
    />
  </div>
</template>

<style lang="scss" scoped>
.labeled-input-suggest {
  display: flex;
  min-width: 0;

  .suggest-input {
    flex: 1 1 auto;
    min-width: 0;
    border-radius: var(--border-radius) 0 0 var(--border-radius);
    border-right: 0;

    &.focused,
    &:focus-visible {
      // The toggle already supplies the right edge of the input.
      outline: none !important;
      border-color: var(--primary-keyboard-focus);
    }
  }

  .suggest-toggle {
    display: flex;
    flex: 0 0 40px;
    border: var(--border-width) solid var(--primary);
    border-radius: 0 var(--border-radius) var(--border-radius) 0;
    background: var(--primary);
    color: var(--primary-text);

    &:not(.vs--disabled):hover,
    &.vs--open {
      border-color: var(--primary-hover-bg);
      background: var(--primary-hover-bg);
      color: var(--primary-hover-text, var(--primary-text));
    }

    &.vs--disabled {
      border-color: var(--input-disabled-border);
      background: var(--input-disabled-bg);
      color: var(--dropdown-disabled-text);
    }
  }

  &[data-menu-placement] .suggest-input {
    border-color: var(--primary-border);
  }

  &[data-menu-placement^="bottom"] > * {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
  }

  &[data-menu-placement^="top"] > * {
    border-top-left-radius: 0;
    border-top-right-radius: 0;
  }
}

:global(.labeled-input-suggest .suggest-toggle .vs__dropdown-toggle) {
  width: 100%;
  background: transparent;
  border: 0;
}

:global(.labeled-input-suggest .suggest-toggle .vs__selected-options) {
  display: none;
}

:global(.labeled-input-suggest .suggest-toggle .vs__actions) {
  justify-content: center;
}

:global(.labeled-input-suggest .suggest-toggle .vs__actions::after) {
  height: auto;
  margin: 0;
  padding: 0;
  line-height: 1;
}

:global(.vs__dropdown-menu.labeled-input-suggest-menu) {
  min-width: 0;
}

:global(.labeled-input-suggest-menu[data-popper-placement^="top"]) {
  border-radius: var(--border-radius) var(--border-radius) 0 0;
}

:global(.labeled-input-suggest-menu .vs__dropdown-option) {
  white-space: normal;
  overflow-wrap: anywhere;
}
</style>
