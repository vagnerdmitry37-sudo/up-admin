import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { ContentLanguageFormGroup } from '../content-language-form-value';

@Component({
  selector: 'app-content-language-form',
  imports: [TranslocoPipe, FormLayout, TextField],
  templateUrl: './content-language-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentLanguageForm {
  form = input.required<ContentLanguageFormGroup>();
}
