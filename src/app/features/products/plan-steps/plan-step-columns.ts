import { ProductPlanStep } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { planStepIconLabel } from './plan-step-icons';

export const planStepColumns = (defaultLanguageCode: string): TableColumn<ProductPlanStep>[] => [
  { header: 'Order', value: (step) => step.sortOrder, align: 'end' },
  { header: 'Icon', value: (step) => planStepIconLabel(step.icon) },
  { header: 'Title', value: (step) => step.title[defaultLanguageCode] ?? '' },
];
