import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { Language } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { EntityPage } from '@shared/entity/entity-page/entity-page';
import { loadedListApi } from '@shared/entity/loaded-list-api';
import { FormSection } from '@shared/form-section/form-section';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { LanguagesService } from '../languages.service';
import { registerLanguagesPageActions } from './languages-page-actions';

@Component({
  selector: 'app-languages-page',
  imports: [EntityForm, EntityPage, FormSection, SelectField],
  providers: [EntityDrafts],
  templateUrl: './languages-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguagesPage {
  protected readonly languagesService = inject(LanguagesService);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly columns: TableColumn<Language>[] = [
    { header: 'Code', value: (language) => language.code },
    { header: 'Name', value: (language) => language.name },
    { header: 'Native name', value: (language) => language.nativeName },
    { header: 'Created', value: (language) => language.createdAt },
  ];

  protected readonly languages = this.languagesService.languages();
  protected readonly listApi = loadedListApi(this.languages, this.languagesService.api.delete);
  private readonly items = computed(() =>
    this.languages.hasValue() ? this.languages.value().items : [],
  );
  protected readonly languageOptions = computed(() =>
    this.items().map((language) => ({
      label: `${language.code} · ${language.name}`,
      value: language.id,
    })),
  );
  protected readonly defaultLanguage = computed(() => {
    const defaultLanguage = this.items().find((language) => language.isDefault);
    return defaultLanguage ? { languageId: defaultLanguage.id } : undefined;
  });
  protected readonly form = this.formBuilder.group({ languageId: [''] });

  constructor() {
    registerLanguagesPageActions({
      saveDefaultLanguage: async () => {
        await this.languagesService.updateDefaultLanguage(this.form.getRawValue());
        this.languages.reload();
      },
    });
  }
}
