import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { FormSection } from '@shared/form-section/form-section';

@Component({
  selector: 'app-select-language-section',
  imports: [FormSection, SelectField],
  templateUrl: './select-language-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectLanguageSection {
  protected readonly apiClient = inject(ApiClient);  
}
