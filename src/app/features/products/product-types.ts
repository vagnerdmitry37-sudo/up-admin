import { PricingTypeOption, ProductType, ProductTypeOption } from '@core/api/models';

export const INDIVIDUAL_TRANSFER: ProductType = 'IndividualTransfer';

export const pricingTypeLabel = (
  productTypes: ProductTypeOption[],
  pricingTypes: PricingTypeOption[],
  type: ProductType | null,
) => {
  const pricingType = productTypes.find((option) => option.value === type)?.pricingType;
  return pricingTypes.find((option) => option.value === pricingType)?.label;
};

export const maxMeetingPoints = (productTypes: ProductTypeOption[], type: ProductType | null) =>
  productTypes.find((option) => option.value === type)?.maxMeetingPoints ?? null;
