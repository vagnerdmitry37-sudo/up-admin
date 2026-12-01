import {
  CreateProductRequest,
  ProductDetails,
  ProductPrice,
  ProductPriceRequest,
  ProductTranslation,
  ProductTranslationRequest,
  ProductType,
  TransferRoute,
  UpdateProductRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { GalleryImage } from '@shared/image-upload/image-gallery';

export type PriceAmounts = Record<string, number | null>;

export interface ProductTexts {
  name: string;
  shortDescription: string;
  seoDescription: string;
  route: TransferRoute;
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

const EMPTY_ROUTE: TransferRoute = { from: '', to: '' };

const hasRoute = (route: TransferRoute) => Boolean(route.from || route.to);

export const hasText = (texts: ProductTexts) =>
  Boolean(texts.name || texts.shortDescription || texts.seoDescription || hasRoute(texts.route));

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
    translations.map(({ languageId, name, shortDescription, seoDescription, route }) => [
      languageId,
      { name, shortDescription, seoDescription, route: route ?? EMPTY_ROUTE },
    ]),
  );

const toRouteRequest = (route: TransferRoute, withRoute: boolean) =>
  withRoute && hasRoute(route) ? route : null;

const toTranslationRequests = (
  translations: ProductTranslations,
  withRoute: boolean,
): ProductTranslationRequest[] =>
  Object.entries(translations).flatMap(([languageId, texts]) =>
    hasText(texts) ? [{ languageId, ...texts, route: toRouteRequest(texts.route, withRoute) }] : [],
  );

export const toProductFormValue = (product: ProductDetails): ProductFormValue => ({
  type: product.type,
  name: product.name,
  shortDescription: product.shortDescription,
  seoDescription: product.seoDescription,
  route: product.route ?? EMPTY_ROUTE,
  prices: toPriceAmounts(product.prices),
  translations: toProductTranslations(product.translations),
  images: [],
});

export const toCreateProductRequest = (
  value: CompleteProductFormValue,
  withRoute: boolean,
): CreateProductRequest => ({
  type: value.type,
  name: value.name,
  shortDescription: value.shortDescription,
  seoDescription: value.seoDescription,
  route: toRouteRequest(value.route, withRoute),
  prices: toPriceRequests(value.prices),
  translations: toTranslationRequests(value.translations, withRoute),
});

export const toUpdateProductRequest = (
  value: EntityUpdate<CompleteProductFormValue>,
  withRoute: boolean,
): UpdateProductRequest => ({ id: value.id, ...toCreateProductRequest(value, withRoute) });
