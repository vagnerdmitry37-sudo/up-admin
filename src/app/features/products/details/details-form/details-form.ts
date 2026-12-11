import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Currency, ProductDetails } from '@core/api/models';
import { injectLocalize } from '@core/interface-language/localize';
import { injectTranslate } from '@core/interface-language/translate';
import { ReferenceDataService } from '@core/reference-data.service';
import { TranslocoPipe } from '@jsverse/transloco';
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
import { pricesHeading } from '../pricing-types';

@Component({
  selector: 'app-details-form',
  imports: [
    TranslocoPipe,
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

  private referenceDataService = inject(ReferenceDataService);
  productTypes = this.referenceDataService.productTypes;
  private translate = injectTranslate();
  pricesHeading = computed(() => this.translate(pricesHeading(this.product()?.pricingType)));

  meetingPointLabel = (meetingPoint: MeetingPointOption) => meetingPoint.name;

  private detailsService = inject(DetailsService);
  imageWriter = this.detailsService.imageWriter;
  searchMeetingPoints = this.detailsService.searchMeetingPoints;
  vehicleLabel = (vehicle: VehicleOption) => vehicle.name;
  searchVehicles = this.detailsService.searchVehicles;

  priceLabel = (currency: Currency) =>
    currency.isBase
      ? this.translate('products.basePriceLabel', { code: currency.code })
      : currency.code;

  private localize = injectLocalize();

  calculatedPrices = computed(() =>
    Object.fromEntries(
      this.product()
        ?.prices.filter((price) => price.isCalculated)
        .map((price) => [price.currencyId, this.localize.price(price.amount)]) ?? [],
    ),
  );
}
