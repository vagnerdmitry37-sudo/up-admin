import { definePreset } from '@openng/optimus-ui-themes';
import Aura from '@openng/optimus-ui-themes/aura';
import { DARK_THEME_CLASS } from './theme';

const zincSurface = {
  0: '#ffffff',
  50: '{zinc.50}',
  100: '{zinc.100}',
  200: '{zinc.200}',
  300: '{zinc.300}',
  400: '{zinc.400}',
  500: '{zinc.500}',
  600: '{zinc.600}',
  700: '{zinc.700}',
  800: '{zinc.800}',
  900: '{zinc.900}',
  950: '{zinc.950}',
};

const fieldDropdownButton = (component: string) => `
  .p-iftalabel .p-${component}-dropdown {
    background: var(--p-surface-100);
    border-inline-start: 1px solid var(--p-form-field-border-color);
    color: var(--p-surface-600);
    transition:
      background var(--p-transition-duration),
      color var(--p-transition-duration);
  }
  .p-iftalabel .p-${component}:not(.p-disabled) .p-${component}-dropdown:hover {
    background: var(--p-surface-200);
    color: var(--p-surface-700);
  }
  .p-iftalabel .p-${component}-clear-icon {
    margin-inline-end: var(--p-form-field-padding-x);
  }
  .${DARK_THEME_CLASS} .p-iftalabel .p-${component}-dropdown {
    background: var(--p-surface-800);
    color: var(--p-surface-300);
  }
  .${DARK_THEME_CLASS} .p-iftalabel .p-${component}:not(.p-disabled) .p-${component}-dropdown:hover {
    background: var(--p-surface-700);
    color: var(--p-surface-200);
  }
`;

const fieldChips = (container: string, chip: string) => `
  .p-iftalabel ${container}:has(${chip}) {
    --app-field-chips-gap: calc(var(--p-iftalabel-input-padding-bottom) - var(--p-form-field-padding-y) / 2);
    padding-inline-start: var(--app-field-chips-gap);
    padding-block-end: var(--app-field-chips-gap);
  }
  .p-iftalabel ${container} ${chip} {
    padding-block: calc(var(--p-form-field-padding-y) / 4);
    padding-inline: var(--p-chip-padding-x);
  }
`;

export const NoirPreset = definePreset(Aura, {
  semantic: {
    primary: zincSurface,
    colorScheme: {
      light: {
        surface: zincSurface,
        primary: {
          color: '{zinc.950}',
          contrastColor: '#ffffff',
          hoverColor: '{zinc.900}',
          activeColor: '{zinc.800}',
        },
        highlight: {
          background: '{zinc.950}',
          focusBackground: '{zinc.700}',
          color: '#ffffff',
          focusColor: '#ffffff',
        },
      },
      dark: {
        primary: {
          color: '{zinc.50}',
          contrastColor: '{zinc.950}',
          hoverColor: '{zinc.100}',
          activeColor: '{zinc.200}',
        },
        highlight: {
          background: 'rgba(250, 250, 250, .16)',
          focusBackground: 'rgba(250, 250, 250, .24)',
          color: 'rgba(255, 255, 255, .87)',
          focusColor: 'rgba(255, 255, 255, .87)',
        },
      },
    },
  },
  components: {
    menu: {
      item: {
        padding: '0.875rem 1rem',
      },
      css: `
        .p-menu-overlay.p-anchored-overlay-enter-active {
          animation-name: p-menu-overlay-fade-in;
        }
        .p-menu-overlay.p-anchored-overlay-leave-active {
          animation-name: p-menu-overlay-fade-out;
        }
        @keyframes p-menu-overlay-fade-in {
          from { opacity: 0; }
        }
        @keyframes p-menu-overlay-fade-out {
          to { opacity: 0; }
        }
      `,
    },
    speeddial: {
      css: `
        .p-speeddial-item {
          transition:
            transform 200ms cubic-bezier(0.4, 0, 0.2, 1),
            opacity 200ms ease-out,
            visibility 0s linear 0s;
        }
        .p-speeddial-open .p-speeddial-item.p-hidden {
          transform: scale(0.6);
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition:
            transform 150ms ease-in,
            opacity 150ms ease-in,
            visibility 0s linear 150ms;
          transition-delay: 0s, 0s, 150ms;
        }
        @media (prefers-reduced-motion: reduce) {
          .p-speeddial-item,
          .p-speeddial-open .p-speeddial-item.p-hidden {
            transition: none;
          }
        }
      `,
    },
    toast: {
      css: `
        .p-toast {
          line-height: normal;
        }
        .p-toast .p-toast-summary {
          line-height: var(--p-toast-close-button-height);
        }
        .p-toast .p-toast-message-content .p-toast-message-icon {
          margin-block: calc((var(--p-toast-close-button-height) - var(--p-toast-icon-size)) / 2);
        }
        .p-toast .p-toast-message-content .p-toast-close-button {
          margin-block-start: 0;
        }
      `,
    },
    datepicker: {
      css: `
        .p-datepicker-input.app-symbol-placeholder::placeholder {
          color: var(--p-inputtext-color);
          font-size: 1.4em;
        }
      `,
    },
    autocomplete: {
      css: `
        ${fieldChips('.p-autocomplete-input-multiple', '.p-autocomplete-chip')}
        .p-iftalabel .p-autocomplete-clearable .p-autocomplete-input-multiple:has(.p-autocomplete-chip) {
          padding-inline-end: calc(var(--p-form-field-padding-x) * 2 + var(--p-icon-size));
        }
        .p-iftalabel .p-autocomplete-input-multiple:has(.p-autocomplete-chip) {
          --app-search-input-width: 3rem;
        }
        .p-iftalabel .p-autocomplete-chip-item {
          max-width: calc(100% - var(--app-search-input-width) - var(--p-form-field-padding-y) / 2);
        }
        .p-iftalabel .p-autocomplete-chip-item ~ .p-autocomplete-input-chip {
          flex-basis: var(--app-search-input-width);
          min-width: 0;
        }
        span.p-autocomplete-chip-icon {
          display: flex;
          flex-shrink: 0;
          cursor: pointer;
          color: var(--p-chip-remove-icon-color);
          border-radius: 50%;
        }
      `,
    },
    multiselect: {
      css: `
        .p-multiselect-label {
          line-height: normal;
        }
        .p-multiselect-display-chip .p-multiselect-label {
          flex-wrap: wrap;
          white-space: normal;
        }
        ${fieldDropdownButton('multiselect')}
        ${fieldChips('.p-multiselect-display-chip .p-multiselect-label', '.p-chip')}
      `,
    },
    select: {
      css: `
        .p-select-label {
          line-height: normal;
        }
        ${fieldDropdownButton('select')}
      `,
    },
    togglebutton: {
      css: `
        .p-togglebutton-content {
          min-width: 0;
        }
        .p-togglebutton-label {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      `,
    },
    message: {
      css: `
        :has(> .p-message.app-field-error) {
          position: relative;
        }
        .p-message.app-field-error {
          position: absolute;
          top: 100%;
          inset-inline: 0;
          padding-block-start: 0.25rem;
        }
        .p-message.app-field-error .p-message-content,
        .p-message.app-field-error .p-message-text {
          min-width: 0;
        }
        .p-message.app-field-error .p-message-text {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      `,
    },
    editor: {
      content: {
        background: '{form.field.background}',
      },
    },
    textarea: {
      css: `
        .p-textarea {
          vertical-align: top;
        }
      `,
    },
  },
});
