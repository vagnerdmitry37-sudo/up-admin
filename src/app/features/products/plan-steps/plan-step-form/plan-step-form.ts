import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { IconField } from '@shared/form-fields/icon-field/icon-field';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { MIN_DURATION_MINUTES, PlanStepFormGroup } from '../plan-step-form-value';
import { Row } from '@shared/row/row';

@Component({
  selector: 'app-plan-step-form',
  imports: [
    TranslocoPipe,
    LanguageTexts,
    LanguageTextsSection,
    FormLayout,
    IconField,
    TextField,
    TextareaField,
    NumberField,
    Row,
  ],
  templateUrl: './plan-step-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepForm {
  form = input.required<PlanStepFormGroup>();

  minDurationMinutes = MIN_DURATION_MINUTES;
}
