import { ProductPlanStep } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { planIconClass, planIconLabel } from './plan-icons';

export const planColumns = (defaultLanguageCode: string): TableColumn<ProductPlanStep>[] => [
  { header: 'Time', value: (step) => step.time ?? '' },
  {
    header: 'Icon',
    value: (step) => planIconLabel(step.icon),
    icon: (step) => planIconClass(step.icon),
  },
  { header: 'Title', value: (step) => step.title[defaultLanguageCode] ?? '' },
];
