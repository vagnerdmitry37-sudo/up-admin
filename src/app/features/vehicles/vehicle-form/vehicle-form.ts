import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Language, VehicleDetails } from '@core/api/models';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormSection } from '@shared/form-section/form-section';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { VehicleFormValue, toVehicleFormValue } from '../vehicle-form-value';
import { VehiclesService } from '../vehicles.service';

type LanguageTextsGroup = FormGroup<{
  name: FormControl<string>;
  description: FormControl<string>;
}>;

const NAME_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;
const MIN_PASSENGERS = 1;
const MAX_CAPACITY = 100;

const requiresNameInUsedLanguages =
  (defaultLanguageCode: string | undefined): ValidatorFn =>
  (control) => {
    const texts = control as FormRecord<LanguageTextsGroup>;
    for (const [languageCode, languageTexts] of Object.entries(texts.controls)) {
      const { name, description } = languageTexts.controls;
      const used = languageCode === defaultLanguageCode || Boolean(description.value);
      const missing = used && name.value === '';
      if (missing !== name.hasError('required')) {
        name.setErrors(missing ? { required: true } : null);
      }
    }
    return null;
  };

@Component({
  selector: 'app-vehicle-form',
  imports: [
    EntityForm,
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
  readonly vehicle = input<VehicleDetails>();
  readonly copyOf = input<VehicleDetails>();
  readonly languages = input<Language[]>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly minPassengers = MIN_PASSENGERS;
  protected readonly imageWriter = inject(VehiclesService).imageWriter;

  protected readonly form = computed(() => {
    const languages = this.languages();
    return languages ? this.vehicleForm(languages) : undefined;
  });
  protected readonly formValue = computed(() => {
    const vehicle = this.vehicle();
    return vehicle ? toVehicleFormValue(vehicle) : undefined;
  });
  protected readonly copyValue = computed((): VehicleFormValue | undefined => {
    const copyOf = this.copyOf();
    return copyOf ? toVehicleFormValue(copyOf) : undefined;
  });

  private vehicleForm(languages: Language[]) {
    return this.formBuilder.group({
      texts: this.formBuilder.record<LanguageTextsGroup>(
        Object.fromEntries(languages.map((language) => [language.code, this.languageTextsGroup()])),
        { validators: [requiresNameInUsedLanguages(defaultLanguageCode(languages))] },
      ),
      passengerCapacity: this.formBuilder.control<number | null>(null, [
        Validators.required,
        Validators.min(MIN_PASSENGERS),
        Validators.max(MAX_CAPACITY),
      ]),
      largeSuitcases: this.luggageControl(),
      smallSuitcases: this.luggageControl(),
      images: this.formBuilder.control<readonly GalleryImage[]>([]),
    });
  }

  private readonly luggageControl = () =>
    this.formBuilder.control<number | null>(0, [
      Validators.required,
      Validators.min(0),
      Validators.max(MAX_CAPACITY),
    ]);

  private readonly languageTextsGroup = (): LanguageTextsGroup =>
    this.formBuilder.group({
      name: ['', [Validators.maxLength(NAME_MAX_LENGTH)]],
      description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
    });
}
