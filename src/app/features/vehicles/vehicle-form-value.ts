import { CreateVehicleRequest, VehicleDetails, UpdateVehicleRequest } from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { GalleryImage } from '@shared/image-upload/image-gallery';

type LocalizedText = Record<string, string>;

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
  value: EntityUpdate<VehicleFormValue>,
): UpdateVehicleRequest => ({ id: value.id, ...toCreateVehicleRequest(value) });
