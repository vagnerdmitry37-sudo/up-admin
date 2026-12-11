import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  CreateVehicleRequest,
  ContentLanguage,
  UpdateVehicleRequest,
  VehicleDetails,
} from '@core/api/models';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';

type LocalizedText = Record<string, string>;

type LanguageTextsGroup = FormGroup<{
  name: FormControl<string>;
  description: FormControl<string>;
}>;

const NAME_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;
export const MIN_PASSENGERS = 1;
const MAX_CAPACITY = 100;

export interface VehicleLanguageTexts {
  name: string;
  description: string;
}

export type VehicleTexts = Record<string, VehicleLanguageTexts>;

export interface VehicleFormValue {
  texts: VehicleTexts;
  passengerCapacity: number | null;
  largeSuitcases: number | null;
  smallSuitcases: number | null;
  images: readonly GalleryImage[];
}

const requiresNameInUsedLanguages =
  (defaultLanguage: string | undefined): ValidatorFn =>
  (control) => {
    const texts = control as FormRecord<LanguageTextsGroup>;
    for (const [languageCode, languageTexts] of Object.entries(texts.controls)) {
      const { name, description } = languageTexts.controls;
      const used = languageCode === defaultLanguage || Boolean(description.value);
      const missing = used && name.value === '';
      if (missing !== name.hasError('required')) {
        name.setErrors(missing ? { required: true } : null);
      }
    }
    return null;
  };

const languageTextsGroup = (formBuilder: NonNullableFormBuilder): LanguageTextsGroup =>
  formBuilder.group({
    name: ['', [Validators.maxLength(NAME_MAX_LENGTH)]],
    description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
  });

const luggageControl = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.control<number | null>(0, [
    Validators.required,
    Validators.min(0),
    Validators.max(MAX_CAPACITY),
  ]);

export const vehicleFormGroup = (
  formBuilder: NonNullableFormBuilder,
  languages: ContentLanguage[],
) =>
  formBuilder.group({
    texts: formBuilder.record<LanguageTextsGroup>(
      Object.fromEntries(
        languages.map((language) => [language.code, languageTextsGroup(formBuilder)]),
      ),
      { validators: [requiresNameInUsedLanguages(defaultLanguageCode(languages))] },
    ),
    passengerCapacity: formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(MIN_PASSENGERS),
      Validators.max(MAX_CAPACITY),
    ]),
    largeSuitcases: luggageControl(formBuilder),
    smallSuitcases: luggageControl(formBuilder),
    images: formBuilder.control<readonly GalleryImage[]>([]),
  });

export type VehicleFormGroup = ReturnType<typeof vehicleFormGroup>;

const toVehicleTexts = (vehicle: VehicleDetails): VehicleTexts => {
  const languageCodes = new Set([
    ...Object.keys(vehicle.name),
    ...Object.keys(vehicle.description),
  ]);
  return Object.fromEntries(
    [...languageCodes].map((languageCode) => [
      languageCode,
      {
        name: vehicle.name[languageCode] ?? '',
        description: vehicle.description[languageCode] ?? '',
      },
    ]),
  );
};

const toLocalizedText = (
  texts: VehicleTexts,
  textOf: (languageTexts: VehicleLanguageTexts) => string,
): LocalizedText =>
  Object.fromEntries(
    Object.entries(texts).flatMap(([languageCode, languageTexts]) => {
      const text = textOf(languageTexts);
      return text ? [[languageCode, text]] : [];
    }),
  );

export const toVehicleFormValue = (vehicle: VehicleDetails): VehicleFormValue => ({
  texts: toVehicleTexts(vehicle),
  passengerCapacity: vehicle.passengerCapacity,
  largeSuitcases: vehicle.largeSuitcases,
  smallSuitcases: vehicle.smallSuitcases,
  images: [],
});

export const toCreateVehicleRequest = (value: VehicleFormValue): CreateVehicleRequest => ({
  name: toLocalizedText(value.texts, (texts) => texts.name),
  description: toLocalizedText(value.texts, (texts) => texts.description),
  passengerCapacity: value.passengerCapacity ?? 0,
  largeSuitcases: value.largeSuitcases ?? 0,
  smallSuitcases: value.smallSuitcases ?? 0,
});

export const toUpdateVehicleRequest = (
  value: VehicleFormValue & { id: string },
): UpdateVehicleRequest => ({ id: value.id, ...toCreateVehicleRequest(value) });
