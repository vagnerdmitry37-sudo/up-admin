import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ContentLanguage } from '@core/api/models';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ContentLanguagesService } from '@core/content-languages.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';

@Component({
  selector: 'app-content-languages-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './content-languages-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentLanguagesPage {
  private contentLanguagesService = inject(ContentLanguagesService);
  private contentLanguagesState = inject(ContentLanguagesState);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  selection = signal<ContentLanguage[]>([]);
  rows = lazyRows<ContentLanguage>(() => this.contentLanguagesService.list);
  loading = this.rows.isLoading;

  defaultLanguageId = computed(() => this.contentLanguagesState.defaultLanguage()?.id);
  defaultLanguageControl = new FormControl('', { nonNullable: true });

  columns: TableColumn<ContentLanguage>[] = [
    {
      header: 'fields.default',
      radio: { control: this.defaultLanguageControl, value: (language) => language.id },
    },
    { header: 'fields.code', value: (language) => language.code },
    { header: 'fields.name', value: (language) => language.name },
    { header: 'fields.nativeName', value: (language) => language.nativeName },
  ];

  private selectedIds = computed(() => this.selection().map((language) => language.id));
  private selectedId = computed(() =>
    this.selectedIds().length === 1 ? this.selectedIds()[0] : undefined,
  );
  private hasSelection = computed(() => this.selectedIds().length > 0);
  private hasOneSelected = computed(() => this.selectedId() !== undefined);
  private hasNoSelection = computed(() => this.selectedIds().length === 0);

  constructor() {
    effect(() => {
      const id = this.defaultLanguageId();
      untracked(() => this.showSavedDefaultLanguage(id));
    });

    this.defaultLanguageControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((id) => this.saveDefaultLanguage(id));

    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: { run: this.deleteSelected, visible: this.hasSelection },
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
    this.reload();
  };

  private showSavedDefaultLanguage = (id: string | undefined) =>
    this.defaultLanguageControl.reset(id ?? '', { emitEvent: false });

  private saveDefaultLanguage = async (id: string) => {
    if (!id || id === this.defaultLanguageId()) return;
    this.defaultLanguageControl.disable({ emitEvent: false });
    try {
      await this.contentLanguagesService.updateDefaultLanguage({ languageId: id });
      this.reload();
    } catch {
      this.showSavedDefaultLanguage(this.defaultLanguageId());
    } finally {
      this.defaultLanguageControl.enable({ emitEvent: false });
    }
  };
}
