import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { LanguageFormGroup } from '../language-form-value';

@Component({
  selector: 'app-language-form',
  imports: [FormLayout, TextField],
  templateUrl: './language-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageForm {
  form = input.required<LanguageFormGroup>();
}
