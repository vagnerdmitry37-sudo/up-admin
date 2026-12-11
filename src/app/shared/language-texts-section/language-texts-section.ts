import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChild, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { FormSection } from '@shared/form-section/form-section';
import { startWith, switchMap } from 'rxjs';
import { defaultLanguageCode } from './language-options';
import { LanguageTexts } from './language-texts';

@Component({
  selector: 'app-language-texts-section',
  imports: [TranslocoPipe, ReactiveFormsModule, FormSection, NgTemplateOutlet, SelectButton],
  templateUrl: './language-texts-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageTextsSection {
  private languages = inject(ContentLanguagesState).languages;

  private formBuilder = inject(NonNullableFormBuilder);
  private languageTexts = contentChild.required(LanguageTexts);

  languageCodes = computed(() => (this.languages() ?? []).map((language) => language.code));
  selectedLanguage = computed(() =>
    this.formBuilder.control(defaultLanguageCode(this.languages() ?? [])),
  );
  private selectedLanguageCode = toSignal(
    toObservable(this.selectedLanguage).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: '' },
  );

  fields = computed(() => this.languageTexts().template);
  selectedTexts = computed(
    () => this.languageTexts().appLanguageTexts().controls[this.selectedLanguageCode()],
  );
}
