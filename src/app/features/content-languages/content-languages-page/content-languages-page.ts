import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ContentLanguage } from '@core/api/models';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ContentLanguagesService } from '@core/content-languages.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { formDraft } from '@shared/form-draft/form-draft';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';

@Component({
  selector: 'app-content-languages-page',
  imports: [TranslocoPipe, DataTable, EmptyState, FormLayout, FormSection, SelectField],
  templateUrl: './content-languages-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentLanguagesPage {
  private contentLanguagesService = inject(ContentLanguagesService);
  private contentLanguagesState = inject(ContentLanguagesState);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<ContentLanguage>[] = [
    { header: 'fields.code', value: (language) => language.code },
    { header: 'fields.name', value: (language) => language.name },
    { header: 'fields.nativeName', value: (language) => language.nativeName },
    { header: 'fields.created', value: (language) => language.createdAt },
  ];

  selection = signal<ContentLanguage[]>([]);
  rows = lazyRows<ContentLanguage>(() => this.contentLanguagesService.list);
  loading = this.rows.isLoading;

  languageOptions = computed(() =>
    (this.contentLanguagesState.languages() ?? []).map((language) => ({
      label: `${language.code} · ${language.name}`,
      value: language.id,
    })),
  );
  defaultLanguageId = computed(() => this.contentLanguagesState.defaultLanguage()?.id);
  form = inject(NonNullableFormBuilder).group({ languageId: [''] });
  private draft = formDraft(() => this.form);

  private selectedIds = computed(() => this.selection().map((language) => language.id));
  private selectedId = computed(() =>
    this.selectedIds().length === 1 ? this.selectedIds()[0] : undefined,
  );
  private hasSelection = computed(() => this.selectedIds().length > 0);
  private hasOneSelected = computed(() => this.selectedId() !== undefined);
  private hasNoSelection = computed(() => this.selectedIds().length === 0);

  constructor() {
    effect(() => {
      const languageId = this.defaultLanguageId();
      if (!languageId) return;
      untracked(() => this.draft.reset({ languageId }));
    });

    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: { run: this.deleteSelected, visible: this.hasSelection },
      save: { run: this.saveDefaultLanguage, visible: this.draft.canSave },
    }));
  }

  move = ({ row, target }: TableRowMove<ContentLanguage>) =>
    this.contentLanguagesService
      .move(row.id, target.id)
      .then(() => this.contentLanguagesState.refresh())
      .catch(() => this.rows.reload());

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['editor'], { relativeTo: this.route, queryParams });

  private createLink = () => this.editorLink({});

  private editLink = () => {
    const id = this.selectedId();
    return id ? this.editorLink({ id }) : null;
  };

  private reload = () => {
    this.rows.reload();
    this.contentLanguagesState.refresh();
  };

  private deleteSelected = async () => {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    await this.contentLanguagesService.delete(ids);
    this.selection.set([]);
    this.draft.reset({ languageId: this.defaultLanguageId() });
    this.reload();
  };

  private saveDefaultLanguage = async () => {
    await this.contentLanguagesService.updateDefaultLanguage(this.form.getRawValue());
    this.reload();
  };
}
