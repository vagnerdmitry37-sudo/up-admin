import {
  CreateProductRequest,
  IndividualTransfer,
  MeetingPointDetails,
  ProductDetails,
  ProductPrice,
  ProductPriceRequest,
  ProductStatus,
  ProductType,
  UpdateProductRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { INDIVIDUAL_TRANSFER } from './product-types';

export type PriceAmounts = Record<string, number | null>;

type LocalizedText = Record<string, string>;

export interface IndividualTransferTexts {
  from: string;
  to: string;
}

export interface ProductLanguageTexts {
  name: string;
  shortDescription: string;
  seoDescription: string;
  description: string | null;
  plan: string | null;
  included: string | null;
  notIncluded: string | null;
  individualTransfer: IndividualTransferTexts;
}

export type ProductTexts = Record<string, ProductLanguageTexts>;

export interface MeetingPointOption {
  id: string;
  name: string;
}

export interface ProductFormValue {
  type: ProductType | null;
  status: ProductStatus;
  durationMinutes: number | null;
  texts: ProductTexts;
  meetingPoints: MeetingPointOption[];
  prices: PriceAmounts;
  images: readonly GalleryImage[];
}

export interface CompleteProductFormValue extends ProductFormValue {
  type: ProductType;
}

const EMPTY_INDIVIDUAL_TRANSFER: IndividualTransfer = { from: {}, to: {} };

const toPriceAmounts = (prices: ProductPrice[]): PriceAmounts =>
  Object.fromEntries(
    prices.filter((price) => !price.isCalculated).map((price) => [price.currencyId, price.amount]),
  );

const toPriceRequests = (amounts: PriceAmounts): ProductPriceRequest[] =>
  Object.entries(amounts).flatMap(([currencyId, amount]) =>
    amount === null ? [] : [{ currencyId, amount }],
  );

const toProductTexts = (product: ProductDetails): ProductTexts => {
  const { from, to } = product.individualTransfer ?? EMPTY_INDIVIDUAL_TRANSFER;
  const localizedTexts = [
    product.name,
    product.shortDescription,
    product.seoDescription,
    product.description,
    product.plan,
    product.included,
    product.notIncluded,
    from,
    to,
  ];
  const languageCodes = new Set(localizedTexts.flatMap((text) => Object.keys(text)));
  return Object.fromEntries(
    [...languageCodes].map((languageCode) => [
      languageCode,
      {
        name: product.name[languageCode] ?? '',
        shortDescription: product.shortDescription[languageCode] ?? '',
        seoDescription: product.seoDescription[languageCode] ?? '',
        description: product.description[languageCode] ?? '',
        plan: product.plan[languageCode] ?? '',
        included: product.included[languageCode] ?? '',
        notIncluded: product.notIncluded[languageCode] ?? '',
        individualTransfer: { from: from[languageCode] ?? '', to: to[languageCode] ?? '' },
      },
    ]),
  );
};

const toLocalizedText = (
  texts: ProductTexts,
  textOf: (languageTexts: ProductLanguageTexts) => string | null,
): LocalizedText =>
  Object.fromEntries(
    Object.entries(texts).flatMap(([languageCode, languageTexts]) => {
      const text = textOf(languageTexts);
      return text ? [[languageCode, text]] : [];
    }),
  );

const toIndividualTransferRequest = (value: CompleteProductFormValue) =>
  value.type === INDIVIDUAL_TRANSFER
    ? {
        from: toLocalizedText(value.texts, (texts) => texts.individualTransfer.from),
        to: toLocalizedText(value.texts, (texts) => texts.individualTransfer.to),
      }
    : null;

const toMeetingPointOption = (
  meetingPoint: MeetingPointDetails,
  languageCode: string,
): MeetingPointOption => ({
  id: meetingPoint.id,
  name: meetingPoint.name[languageCode] ?? Object.values(meetingPoint.name)[0] ?? '',
});

export const toProductFormValue = (
  product: ProductDetails,
  defaultLanguageCode: string,
): ProductFormValue => ({
  type: product.type,
  status: product.status,
  durationMinutes: product.durationMinutes ?? null,
  texts: toProductTexts(product),
  meetingPoints: product.meetingPoints.map((meetingPoint) =>
    toMeetingPointOption(meetingPoint, defaultLanguageCode),
  ),
  prices: toPriceAmounts(product.prices),
  images: [],
});

export const toCreateProductRequest = (value: CompleteProductFormValue): CreateProductRequest => ({
  type: value.type,
  status: value.status,
  durationMinutes: value.durationMinutes,
  name: toLocalizedText(value.texts, (texts) => texts.name),
  shortDescription: toLocalizedText(value.texts, (texts) => texts.shortDescription),
  seoDescription: toLocalizedText(value.texts, (texts) => texts.seoDescription),
  description: toLocalizedText(value.texts, (texts) => texts.description),
  plan: toLocalizedText(value.texts, (texts) => texts.plan),
  included: toLocalizedText(value.texts, (texts) => texts.included),
  notIncluded: toLocalizedText(value.texts, (texts) => texts.notIncluded),
  prices: toPriceRequests(value.prices),
  meetingPointIds: value.meetingPoints.map((meetingPoint) => meetingPoint.id),
  individualTransfer: toIndividualTransferRequest(value),
});

export const toUpdateProductRequest = (
  value: EntityUpdate<CompleteProductFormValue>,
): UpdateProductRequest => ({ id: value.id, ...toCreateProductRequest(value) });
