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
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { toPlanStepFormValue } from '../plan-step-form-value';
import { defaultPlanStepIcon, planStepIconOptions } from '../plan-step-icons';

type LanguageTextsGroup = FormGroup<{
  title: FormControl<string>;
  description: FormControl<string>;
}>;

const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;
const MIN_SORT_ORDER = 0;
const MAX_SORT_ORDER = 1000;
const NEW_STEP_SORT_ORDER = 1;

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

@Component({
  selector: 'app-plan-step-form',
  imports: [
    EntityForm,
    LanguageTexts,
    LanguageTextsSection,
    NumberField,
    SelectField,
    TextField,
    TextareaField,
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
  protected readonly minSortOrder = MIN_SORT_ORDER;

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
    return this.formBuilder.group({
      icon: this.formBuilder.control<string>(defaultPlanStepIcon, Validators.required),
      sortOrder: this.formBuilder.control<number>(NEW_STEP_SORT_ORDER, [
        Validators.required,
        Validators.min(MIN_SORT_ORDER),
        Validators.max(MAX_SORT_ORDER),
      ]),
      texts: this.formBuilder.record<LanguageTextsGroup>(
        Object.fromEntries(languages.map((language) => [language.code, this.languageTextsGroup()])),
        { validators: [requiresTitleInUsedLanguages(defaultLanguageCode(languages))] },
      ),
    });
  }

  private readonly languageTextsGroup = (): LanguageTextsGroup =>
    this.formBuilder.group({
      title: ['', [Validators.maxLength(TITLE_MAX_LENGTH)]],
      description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
    });
}
