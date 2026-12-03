import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Language } from '@core/api/models';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { FormSection } from '@shared/form-section/form-section';
import { startWith, switchMap } from 'rxjs';
import { defaultLanguageCode, languageOptions } from './language-options';
import { LanguageTexts } from './language-texts';

@Component({
  selector: 'app-language-texts-section',
  imports: [FormSection, NgTemplateOutlet, SelectField],
  templateUrl: './language-texts-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageTextsSection {
  readonly languages = input<Language[]>();

  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly languageTexts = contentChild.required(LanguageTexts);

  protected readonly languageOptions = computed(() => languageOptions(this.languages() ?? []));
  protected readonly selectedLanguage = computed(() =>
    this.formBuilder.control(defaultLanguageCode(this.languages() ?? [])),
  );
  private readonly selectedLanguageCode = toSignal(
    toObservable(this.selectedLanguage).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: '' },
  );

  protected readonly fields = computed(() => this.languageTexts().template);
  protected readonly selectedTexts = computed(
    () => this.languageTexts().appLanguageTexts().controls[this.selectedLanguageCode()],
  );
}
