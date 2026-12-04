import { ProductPlanStep } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { planStepIconClass, planStepIconLabel } from './plan-step-icons';

export const planStepColumns = (defaultLanguageCode: string): TableColumn<ProductPlanStep>[] => [
  { header: 'Time', value: (step) => step.time ?? '' },
  {
    header: 'Icon',
    value: (step) => planStepIconLabel(step.icon),
    icon: (step) => planStepIconClass(step.icon),
  },
  { header: 'Title', value: (step) => step.title[defaultLanguageCode] ?? '' },
];
