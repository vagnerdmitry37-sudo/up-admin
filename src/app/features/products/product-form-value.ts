import {
  CreateProductRequest,
  ProductDetails,
  ProductPrice,
  ProductPriceRequest,
  ProductType,
  UpdateProductRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { GalleryImage } from '@shared/image-upload/image-gallery';

export type PriceAmounts = Record<string, number | null>;

export interface ProductFormValue {
  type: ProductType | null;
  name: string;
  shortDescription: string;
  seoDescription: string;
  prices: PriceAmounts;
  images: readonly GalleryImage[];
}

export interface CompleteProductFormValue extends ProductFormValue {
  type: ProductType;
}

const toPriceAmounts = (prices: ProductPrice[]): PriceAmounts =>
  Object.fromEntries(
    prices.filter((price) => !price.isCalculated).map((price) => [price.currencyId, price.amount]),
  );

const toPriceRequests = (amounts: PriceAmounts): ProductPriceRequest[] =>
  Object.entries(amounts).flatMap(([currencyId, amount]) =>
    amount === null ? [] : [{ currencyId, amount }],
  );

export const toProductFormValue = (product: ProductDetails): ProductFormValue => ({
  type: product.type,
  name: product.name,
  shortDescription: product.shortDescription,
  seoDescription: product.seoDescription,
  prices: toPriceAmounts(product.prices),
  images: [],
});

export const toCreateProductRequest = (value: CompleteProductFormValue): CreateProductRequest => ({
  type: value.type,
  name: value.name,
  shortDescription: value.shortDescription,
  seoDescription: value.seoDescription,
  prices: toPriceRequests(value.prices),
});

export const toUpdateProductRequest = (
  value: EntityUpdate<CompleteProductFormValue>,
): UpdateProductRequest => ({ id: value.id, ...toCreateProductRequest(value) });
