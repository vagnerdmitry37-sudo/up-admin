import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { Language } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { loadedListApi } from '@shared/entity/loaded-list-api';
import { FormSection } from '@shared/form-section/form-section';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { LanguagesService } from '../languages.service';
import { registerLanguagesPageActions } from './languages-page-actions';

@Component({
  selector: 'app-languages-page',
  imports: [EntityForm, EntityList, FormSection, SelectField],
  providers: [EntityDrafts],
  templateUrl: './languages-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguagesPage {
  languagesService = inject(LanguagesService);
  private formBuilder = inject(NonNullableFormBuilder);

  columns: TableColumn<Language>[] = [
    { header: 'Code', value: (language) => language.code },
    { header: 'Name', value: (language) => language.name },
    { header: 'Native name', value: (language) => language.nativeName },
    { header: 'Created', value: (language) => language.createdAt },
  ];

  languages = this.languagesService.languages();
  listApi = loadedListApi(this.languages, this.languagesService.api);
  private items = computed(() => (this.languages.hasValue() ? this.languages.value().items : []));
  languageOptions = computed(() =>
    this.items().map((language) => ({
      label: `${language.code} · ${language.name}`,
      value: language.id,
    })),
  );
  defaultLanguage = computed(() => {
    const defaultLanguage = this.items().find((language) => language.isDefault);
    return defaultLanguage ? { languageId: defaultLanguage.id } : undefined;
  });
  form = this.formBuilder.group({ languageId: [''] });

  constructor() {
    registerLanguagesPageActions({
      saveDefaultLanguage: async () => {
        await this.languagesService.updateDefaultLanguage(this.form.getRawValue());
        this.languages.reload();
      },
    });
  }
}
