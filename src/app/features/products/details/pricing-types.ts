import { PricingType } from '@core/api/models';
import { TextKey } from '@core/interface-language/interface-texts';

const PRICES_HEADINGS: Record<PricingType, TextKey> = {
  PerPerson: 'products.pricesPerPerson',
  PerGroup: 'products.pricesPerGroup',
};

export const pricesHeading = (pricingType: PricingType | undefined): TextKey =>
  pricingType ? PRICES_HEADINGS[pricingType] : 'fields.prices';
