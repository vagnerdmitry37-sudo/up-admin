import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Language, ProductPlanStep } from '@core/api/models';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { TimeField } from '@shared/form-fields/time-field/time-field';
import { FormSection } from '@shared/form-section/form-section';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { toPlanStepFormValue } from '../plan-step-form-value';
import { defaultPlanStepIcon, planStepIconOptions } from '../plan-step-icons';

interface PlanStepTimes {
  startTime: FormControl<string | null>;
  endTime: FormControl<string | null>;
}

type LanguageTextsGroup = FormGroup<{
  title: FormControl<string>;
  description: FormControl<string>;
}>;

const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;

const requiresTitleInUsedLanguages =
  (defaultLanguageCode: string | undefined): ValidatorFn =>
  (control) => {
    const texts = control as FormRecord<LanguageTextsGroup>;
    for (const [languageCode, languageTexts] of Object.entries(texts.controls)) {
      const { title, description } = languageTexts.controls;
      const used = languageCode === defaultLanguageCode || Boolean(description.value);
      const missing = used && title.value === '';
      if (missing !== title.hasError('required')) {
        title.setErrors(missing ? { required: true } : null);
      }
    }
    return null;
  };

const endTimeError = (startTime: string | null, endTime: string | null) => {
  if (!endTime) {
    return null;
  }
  if (!startTime) {
    return { startTimeMissing: true };
  }
  return endTime > startTime ? null : { notAfterStartTime: true };
};

const requiresEndTimeAfterStartTime: ValidatorFn = (control) => {
  const { startTime, endTime } = (control as FormGroup<PlanStepTimes>).controls;
  endTime.setErrors(endTimeError(startTime.value, endTime.value));
  return null;
};

@Component({
  selector: 'app-plan-step-form',
  imports: [
    EntityForm,
    FormSection,
    LanguageTexts,
    LanguageTextsSection,
    SelectField,
    TextField,
    TextareaField,
    TimeField,
  ],
  templateUrl: './plan-step-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepForm {
  readonly step = input<ProductPlanStep>();
  readonly copyOf = input<ProductPlanStep>();
  readonly languages = input<Language[]>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly iconOptions = planStepIconOptions;

  protected readonly form = computed(() => {
    const languages = this.languages();
    return languages ? this.planStepForm(languages) : undefined;
  });
  protected readonly formValue = computed(() => {
    const step = this.step();
    return step ? toPlanStepFormValue(step) : undefined;
  });
  protected readonly copyValue = computed(() => {
    const copyOf = this.copyOf();
    return copyOf ? toPlanStepFormValue(copyOf) : undefined;
  });

  private planStepForm(languages: Language[]) {
    return this.formBuilder.group(
      {
        icon: this.formBuilder.control<string>(defaultPlanStepIcon, Validators.required),
        startTime: this.formBuilder.control<string | null>(null),
        endTime: this.formBuilder.control<string | null>(null),
        texts: this.formBuilder.record<LanguageTextsGroup>(
          Object.fromEntries(
            languages.map((language) => [language.code, this.languageTextsGroup()]),
          ),
          { validators: [requiresTitleInUsedLanguages(defaultLanguageCode(languages))] },
        ),
      },
      { validators: [requiresEndTimeAfterStartTime] },
    );
  }

  private readonly languageTextsGroup = (): LanguageTextsGroup =>
    this.formBuilder.group({
      title: ['', [Validators.maxLength(TITLE_MAX_LENGTH)]],
      description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
    });
}
