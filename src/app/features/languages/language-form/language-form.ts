import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Language } from '@core/api/models';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { EntityForm } from '@shared/entity/entity-form/entity-form';

export interface LanguageFormValue {
  code: string;
  name: string;
  nativeName: string;
}

@Component({
  selector: 'app-language-form',
  imports: [TextField, EntityForm],
  templateUrl: './language-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageForm {
  readonly tabId = input<string>();
  readonly language = input<Language>();
  readonly copyOf = input<Language>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly form = this.formBuilder.group({
    code: ['', [Validators.required, Validators.pattern('^[a-z]{2}$')]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    nativeName: ['', [Validators.required, Validators.maxLength(100)]],
  });

  constructor() {
    effect(() => {
      if (this.language()) {
        this.form.controls.code.disable();
      }
    });
  }
}
