import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ContentLanguage, VehicleDetails } from '@core/api/models';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { MIN_PASSENGERS, VehicleFormGroup } from '../vehicle-form-value';
import { VehicleService } from '../vehicle.service';

@Component({
  selector: 'app-vehicle-form',
  imports: [
    FormLayout,
    FormSection,
    ImageUpload,
    LanguageTexts,
    LanguageTextsSection,
    NumberField,
    TextField,
    TextareaField,
  ],
  templateUrl: './vehicle-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleForm {
  form = input.required<VehicleFormGroup>();
  vehicle = input<VehicleDetails>();
  languages = input<ContentLanguage[]>();

  minPassengers = MIN_PASSENGERS;
  imageWriter = inject(VehicleService).imageWriter;
}
