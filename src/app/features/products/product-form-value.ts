import {
  CreateProductRequest,
  DayOfWeek,
  MeetingPointDetails,
  VehicleDetails,
  ProductDetails,
  ProductPrice,
  ProductPriceRequest,
  ProductStatus,
  ProductType,
  UpdateProductRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { DayStartTimes, toDayStartTimes, toDepartureRequests } from './product-departures';

export type PriceAmounts = Record<string, number | null>;

type LocalizedText = Record<string, string>;

export interface ProductLanguageTexts {
  name: string;
  shortDescription: string;
  seoDescription: string;
  description: string | null;
  included: string | null;
  notIncluded: string | null;
  from: string;
  to: string;
}

export type ProductTexts = Record<string, ProductLanguageTexts>;

export interface MeetingPointOption {
  id: string;
  name: string;
}

export interface VehicleOption {
  id: string;
  name: string;
}

export interface ProductFormValue {
  type: ProductType | null;
  status: ProductStatus;
  durationMinutes: number | null;
  availableDays: DayOfWeek[];
  startTimes: DayStartTimes;
  texts: ProductTexts;
  meetingPoints: MeetingPointOption[];
  vehicles: VehicleOption[];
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

const toProductTexts = (product: ProductDetails): ProductTexts => {
  const localizedTexts = [
    product.name,
    product.shortDescription,
    product.seoDescription,
    product.description,
    product.included,
    product.notIncluded,
    product.from,
    product.to,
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
        included: product.included[languageCode] ?? '',
        notIncluded: product.notIncluded[languageCode] ?? '',
        from: product.from[languageCode] ?? '',
        to: product.to[languageCode] ?? '',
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

const toMeetingPointOption = (
  meetingPoint: MeetingPointDetails,
  languageCode: string,
): MeetingPointOption => ({
  id: meetingPoint.id,
  name: meetingPoint.name[languageCode] ?? Object.values(meetingPoint.name)[0] ?? '',
});

const toVehicleOption = (vehicle: VehicleDetails, languageCode: string): VehicleOption => ({
  id: vehicle.id,
  name: vehicle.name[languageCode] ?? Object.values(vehicle.name)[0] ?? '',
});

export const toProductFormValue = (
  product: ProductDetails,
  defaultLanguageCode: string,
): ProductFormValue => ({
  type: product.type,
  status: product.status,
  durationMinutes: product.durationMinutes ?? null,
  availableDays: product.departures.map((departure) => departure.day),
  startTimes: toDayStartTimes(product.departures),
  texts: toProductTexts(product),
  meetingPoints: product.meetingPoints.map((meetingPoint) =>
    toMeetingPointOption(meetingPoint, defaultLanguageCode),
  ),
  vehicles: product.vehicles.map((vehicle) => toVehicleOption(vehicle, defaultLanguageCode)),
  prices: toPriceAmounts(product.prices),
  images: [],
});

export const toCreateProductRequest = (value: CompleteProductFormValue): CreateProductRequest => ({
  type: value.type,
  status: value.status,
  durationMinutes: value.durationMinutes,
  departures: toDepartureRequests(value.availableDays, value.startTimes),
  name: toLocalizedText(value.texts, (texts) => texts.name),
  shortDescription: toLocalizedText(value.texts, (texts) => texts.shortDescription),
  seoDescription: toLocalizedText(value.texts, (texts) => texts.seoDescription),
  description: toLocalizedText(value.texts, (texts) => texts.description),
  included: toLocalizedText(value.texts, (texts) => texts.included),
  notIncluded: toLocalizedText(value.texts, (texts) => texts.notIncluded),
  prices: toPriceRequests(value.prices),
  meetingPointIds: value.meetingPoints.map((meetingPoint) => meetingPoint.id),
  vehicleIds: value.vehicles.map((vehicle) => vehicle.id),
  from: toLocalizedText(value.texts, (texts) => texts.from),
  to: toLocalizedText(value.texts, (texts) => texts.to),
});

export const toUpdateProductRequest = (
  value: EntityUpdate<CompleteProductFormValue>,
): UpdateProductRequest => ({ id: value.id, ...toCreateProductRequest(value) });
