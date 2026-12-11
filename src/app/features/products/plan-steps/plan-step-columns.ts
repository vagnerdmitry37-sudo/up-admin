import { PlanStep } from '@core/api/models';
import { Localize } from '@core/interface-language/localize';
import { TableColumn } from '@shared/data-table/data-table';
import { iconClass, iconLabel } from '@shared/form-fields/icon-field/icon-options';

export const planStepColumns = (
  defaultLanguageCode: string,
  localize: Localize,
): TableColumn<PlanStep>[] => [
  {
    header: 'fields.duration',
    value: (step) => (step.durationMinutes ? localize.duration(step.durationMinutes) : ''),
  },
  {
    header: 'fields.icon',
    value: (step) => iconLabel(step.icon),
    icon: (step) => iconClass(step.icon),
  },
  { header: 'fields.title', value: (step) => step.title[defaultLanguageCode] ?? '' },
];
