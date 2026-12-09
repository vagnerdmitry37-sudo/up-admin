import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Language } from '@core/api/models';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { TimeField } from '@shared/form-fields/time-field/time-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { PlanStepFormGroup } from '../plan-step-form-value';
import { planStepIconOptions } from '../plan-step-icons';

@Component({
  selector: 'app-plan-step-form',
  imports: [
    FormSection,
    LanguageTexts,
    LanguageTextsSection,
    FormLayout,
    SelectField,
    TextField,
    TextareaField,
    TimeField,
  ],
  templateUrl: './plan-step-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepForm {
  form = input.required<PlanStepFormGroup>();
  languages = input<Language[]>();

  iconOptions = planStepIconOptions;
}
