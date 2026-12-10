import { ProductStatus } from '@core/api/models';
import { BadgeSeverity } from '@openng/optimus-ui/types/badge';

export const productStatusSeverity: Record<ProductStatus, BadgeSeverity> = {
  Draft: 'warn',
  Published: 'success',
  Archived: 'contrast',
};
