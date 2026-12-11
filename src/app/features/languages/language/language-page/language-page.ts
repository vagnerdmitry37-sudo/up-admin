import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { LanguageForm } from '../language-form/language-form';
import { languageFormGroup, toLanguageFormValue } from '../language-form-value';
import { LanguageService } from '../language.service';

@Component({
  selector: 'app-language-page',
  imports: [LanguageForm],
  templateUrl: './language-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguagePage {
  id = input<string>();

  private languageService = inject(LanguageService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  language = this.languageService.language(this.id);
  loaded = computed(() => !this.id() || this.language.hasValue());

  form = languageFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  constructor() {
    effect(() => {
      if (!this.language.hasValue()) return;
      const language = this.language.value();
      untracked(() => {
        this.form.controls.code.disable();
        this.draft.reset(toLanguageFormValue(language));
      });
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  private save = async () => {
    if (!this.form.valid) return;
    const value = this.form.getRawValue();
    const id = this.language.value()?.id;
    const saved = id
      ? await this.languageService.update({ ...value, id })
      : await this.languageService.create(value);
    if (!saved) return;
    this.language.set(saved);
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
