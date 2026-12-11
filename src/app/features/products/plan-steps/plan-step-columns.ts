import { PlanStep } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { iconClass, iconLabel } from '@shared/form-fields/icon-field/icon-options';

export const planStepColumns = (defaultLanguageCode: string): TableColumn<PlanStep>[] => [
  { header: 'Duration', value: (step) => step.duration ?? '' },
  {
    header: 'Icon',
    value: (step) => iconLabel(step.icon),
    icon: (step) => iconClass(step.icon),
  },
  { header: 'Title', value: (step) => step.title[defaultLanguageCode] ?? '' },
];
