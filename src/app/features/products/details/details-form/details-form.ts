import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Currency, Language, ProductDetails } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EmptyState } from '@shared/empty-state/empty-state';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { EditorField } from '@shared/form-fields/editor-field/editor-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { DetailsFormGroup, MeetingPointOption, VehicleOption } from '../details-form-value';
import { DetailsService } from '../details.service';
import { pricingTypeLabel } from '../pricing-types';

@Component({
  selector: 'app-details-form',
  imports: [
    NumberField,
    SearchField,
    SelectField,
    TextField,
    TextareaField,
    EditorField,
    FormLayout,
    FormSection,
    ImageUpload,
    EmptyState,
    LanguageTexts,
    LanguageTextsSection,
  ],
  templateUrl: './details-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailsForm {
  form = input.required<DetailsFormGroup>();
  product = input<ProductDetails>();
  currencies = input<Currency[]>();
  languages = input<Language[]>();

  private referenceDataService = inject(ReferenceDataService);
  productTypes = this.referenceDataService.productTypes;
  productStatuses = this.referenceDataService.productStatuses;
  pricesHeading = computed(() => {
    const pricingType = this.product()?.pricingType;
    return pricingType ? `Prices · ${pricingTypeLabel(pricingType)}` : 'Prices';
  });

  meetingPointLabel = (meetingPoint: MeetingPointOption) => meetingPoint.name;

  private detailsService = inject(DetailsService);
  imageWriter = this.detailsService.imageWriter;
  searchMeetingPoints = this.detailsService.searchMeetingPoints;
  vehicleLabel = (vehicle: VehicleOption) => vehicle.name;
  searchVehicles = this.detailsService.searchVehicles;

  priceLabel = (currency: Currency) =>
    `${currency.code} ${currency.symbol}${currency.isBase ? ' (base)' : ''}`;

  calculatedPrices = computed(() =>
    Object.fromEntries(
      this.product()
        ?.prices.filter((price) => price.isCalculated)
        .map((price) => [price.currencyId, price.amount.toFixed(2)]) ?? [],
    ),
  );
}
