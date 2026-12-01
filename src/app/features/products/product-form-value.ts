import {
  CreateProductRequest,
  ProductDetails,
  ProductPrice,
  ProductPriceRequest,
  ProductTranslation,
  ProductTranslationRequest,
  ProductType,
  UpdateProductRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { GalleryImage } from '@shared/image-upload/image-gallery';

export type PriceAmounts = Record<string, number | null>;

export interface ProductTexts {
  name: string;
  shortDescription: string;
  seoDescription: string;
}

export type ProductTranslations = Record<string, ProductTexts>;

export interface ProductFormValue extends ProductTexts {
  type: ProductType | null;
  prices: PriceAmounts;
  translations: ProductTranslations;
  images: readonly GalleryImage[];
}

export interface CompleteProductFormValue extends ProductFormValue {
  type: ProductType;
}

export const hasText = (texts: ProductTexts) =>
  Boolean(texts.name || texts.shortDescription || texts.seoDescription);

const toPriceAmounts = (prices: ProductPrice[]): PriceAmounts =>
  Object.fromEntries(
    prices.filter((price) => !price.isCalculated).map((price) => [price.currencyId, price.amount]),
  );

const toPriceRequests = (amounts: PriceAmounts): ProductPriceRequest[] =>
  Object.entries(amounts).flatMap(([currencyId, amount]) =>
    amount === null ? [] : [{ currencyId, amount }],
  );

const toProductTranslations = (translations: ProductTranslation[]): ProductTranslations =>
  Object.fromEntries(
    translations.map(({ languageId, name, shortDescription, seoDescription }) => [
      languageId,
      { name, shortDescription, seoDescription },
    ]),
  );

const toTranslationRequests = (translations: ProductTranslations): ProductTranslationRequest[] =>
  Object.entries(translations).flatMap(([languageId, texts]) =>
    hasText(texts) ? [{ languageId, ...texts }] : [],
  );

export const toProductFormValue = (product: ProductDetails): ProductFormValue => ({
  type: product.type,
  name: product.name,
  shortDescription: product.shortDescription,
  seoDescription: product.seoDescription,
  prices: toPriceAmounts(product.prices),
  translations: toProductTranslations(product.translations),
  images: [],
});

export const toCreateProductRequest = (value: CompleteProductFormValue): CreateProductRequest => ({
  type: value.type,
  name: value.name,
  shortDescription: value.shortDescription,
  seoDescription: value.seoDescription,
  prices: toPriceRequests(value.prices),
  translations: toTranslationRequests(value.translations),
});

export const toUpdateProductRequest = (
  value: EntityUpdate<CompleteProductFormValue>,
): UpdateProductRequest => ({ id: value.id, ...toCreateProductRequest(value) });
