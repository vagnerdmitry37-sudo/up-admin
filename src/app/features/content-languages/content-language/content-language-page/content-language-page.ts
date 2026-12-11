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
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { ContentLanguageForm } from '../content-language-form/content-language-form';
import {
  contentLanguageFormGroup,
  toContentLanguageFormValue,
} from '../content-language-form-value';
import { ContentLanguageService } from '../content-language.service';

@Component({
  selector: 'app-content-language-page',
  imports: [ContentLanguageForm],
  templateUrl: './content-language-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentLanguagePage {
  id = input<string>();

  private contentLanguageService = inject(ContentLanguageService);
  private contentLanguagesState = inject(ContentLanguagesState);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  language = this.contentLanguageService.language(this.id);
  loaded = computed(() => !this.id() || this.language.hasValue());

  form = contentLanguageFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  constructor() {
    effect(() => {
      if (!this.language.hasValue()) return;
      const language = this.language.value();
      untracked(() => {
        this.form.controls.code.disable();
        this.draft.reset(toContentLanguageFormValue(language));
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
      ? await this.contentLanguageService.update({ ...value, id })
      : await this.contentLanguageService.create(value);
    if (!saved) return;
    this.contentLanguagesState.refresh();
    this.language.set(saved);
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
