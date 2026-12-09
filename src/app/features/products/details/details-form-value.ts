import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  CreateProductRequest,
  Currency,
  Language,
  MeetingPointDetails,
  VehicleDetails,
  ProductDetails,
  ProductPrice,
  ProductPriceRequest,
  ProductStatus,
  ProductType,
  UpdateProductRequest,
} from '@core/api/models';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';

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

export interface DetailsFormValue {
  type: ProductType | null;
  status: ProductStatus;
  texts: ProductTexts;
  meetingPoints: MeetingPointOption[];
  vehicles: VehicleOption[];
  prices: PriceAmounts;
  images: readonly GalleryImage[];
}

export interface CompleteDetailsFormValue extends DetailsFormValue {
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

export const toDetailsFormValue = (
  product: ProductDetails,
  defaultLanguageCode: string,
): DetailsFormValue => ({
  type: product.type,
  status: product.status,
  texts: toProductTexts(product),
  meetingPoints: product.meetingPoints.map((meetingPoint) =>
    toMeetingPointOption(meetingPoint, defaultLanguageCode),
  ),
  vehicles: product.vehicles.map((vehicle) => toVehicleOption(vehicle, defaultLanguageCode)),
  prices: toPriceAmounts(product.prices),
  images: [],
});

export const toCreateProductRequest = (value: CompleteDetailsFormValue): CreateProductRequest => ({
  type: value.type,
  status: value.status,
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
  value: CompleteDetailsFormValue & { id: string },
): UpdateProductRequest => ({ id: value.id, ...toCreateProductRequest(value) });

type LanguageTextsGroup = FormGroup<{
  name: FormControl<string>;
  shortDescription: FormControl<string>;
  seoDescription: FormControl<string>;
  description: FormControl<string | null>;
  included: FormControl<string | null>;
  notIncluded: FormControl<string | null>;
  from: FormControl<string>;
  to: FormControl<string>;
}>;

type ProductTextsForm = FormGroup<{
  texts: FormRecord<LanguageTextsGroup>;
}>;

const NAME_MAX_LENGTH = 200;
const SHORT_DESCRIPTION_MAX_LENGTH = 200;
const SEO_DESCRIPTION_MAX_LENGTH = 160;
const ROUTE_LOCATION_MAX_LENGTH = 200;
const NEW_PRODUCT_STATUS: ProductStatus = 'Draft';

const requiresBaseCurrency: ValidatorFn = () => ({ noBaseCurrency: true });

const setRequired = (field: FormControl<string>, required: boolean) => {
  const missing = required && field.value === '';
  if (missing !== field.hasError('required')) {
    field.setErrors(missing ? { required: true } : null);
  }
};

const requiresTextsInUsedLanguages =
  (defaultLanguageCode: string | undefined): ValidatorFn =>
  (control) => {
    const form = control as ProductTextsForm;
    for (const [languageCode, texts] of Object.entries(form.controls.texts.controls)) {
      const {
        name,
        shortDescription,
        seoDescription,
        description,
        included,
        notIncluded,
        from,
        to,
      } = texts.controls;
      const shownFields = [
        name,
        shortDescription,
        seoDescription,
        description,
        included,
        notIncluded,
        from,
        to,
      ];
      const used =
        languageCode === defaultLanguageCode || shownFields.some((field) => Boolean(field.value));
      for (const field of [name, seoDescription, from, to]) {
        setRequired(field, used);
      }
    }
    return null;
  };

const languageTextsGroup = (formBuilder: NonNullableFormBuilder): LanguageTextsGroup =>
  formBuilder.group({
    name: ['', [Validators.maxLength(NAME_MAX_LENGTH)]],
    shortDescription: ['', [Validators.maxLength(SHORT_DESCRIPTION_MAX_LENGTH)]],
    seoDescription: ['', [Validators.maxLength(SEO_DESCRIPTION_MAX_LENGTH)]],
    description: formBuilder.control<string | null>(''),
    included: formBuilder.control<string | null>(''),
    notIncluded: formBuilder.control<string | null>(''),
    from: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
    to: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
  });

export const detailsFormGroup = (
  formBuilder: NonNullableFormBuilder,
  currencies: Currency[],
  languages: Language[],
) => {
  const prices = formBuilder.record<FormControl<number | null>>(
    Object.fromEntries(
      currencies.map((currency) => [
        currency.id,
        formBuilder.control<number | null>(null, [
          ...(currency.isBase ? [Validators.required] : []),
          Validators.min(0),
        ]),
      ]),
    ),
    { validators: currencies.some((currency) => currency.isBase) ? [] : [requiresBaseCurrency] },
  );
  const texts = formBuilder.record<LanguageTextsGroup>(
    Object.fromEntries(
      languages.map((language) => [language.code, languageTextsGroup(formBuilder)]),
    ),
  );
  return formBuilder.group(
    {
      type: formBuilder.control<ProductType | null>(null, Validators.required),
      status: formBuilder.control<ProductStatus>(NEW_PRODUCT_STATUS, Validators.required),
      texts,
      meetingPoints: formBuilder.control<MeetingPointOption[]>([]),
      vehicles: formBuilder.control<VehicleOption[]>([]),
      prices,
      images: formBuilder.control<readonly GalleryImage[]>([]),
    },
    {
      validators: [requiresTextsInUsedLanguages(defaultLanguageCode(languages))],
    },
  );
};

export type DetailsFormGroup = ReturnType<typeof detailsFormGroup>;
