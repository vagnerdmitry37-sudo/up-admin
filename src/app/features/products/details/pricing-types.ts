import { PricingType } from '@core/api/models';

const PRICING_TYPE_LABELS: Record<PricingType, string> = {
  PerPerson: 'Per person',
  PerGroup: 'Per group',
};

export const pricingTypeLabel = (pricingType: PricingType) => PRICING_TYPE_LABELS[pricingType];
