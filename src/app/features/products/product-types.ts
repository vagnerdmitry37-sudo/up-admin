import { PricingTypeOption, ProductType, ProductTypeOption } from '@core/api/models';

export const typeHasRoute = (productTypes: ProductTypeOption[], type: ProductType | null) =>
  productTypes.some((option) => option.value === type && option.hasRoute);

export const pricingTypeLabel = (
  productTypes: ProductTypeOption[],
  pricingTypes: PricingTypeOption[],
  type: ProductType | null,
) => {
  const pricingType = productTypes.find((option) => option.value === type)?.pricingType;
  return pricingTypes.find((option) => option.value === pricingType)?.label;
};
