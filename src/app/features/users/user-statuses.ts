import { UserStatus } from '@core/api/models';
import { BadgeSeverity } from '@openng/optimus-ui/types/badge';

export const userStatusSeverity: Record<UserStatus, BadgeSeverity> = {
  Pending: 'warn',
  Active: 'success',
  Inactive: 'danger',
};
