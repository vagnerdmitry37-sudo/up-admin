import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Language } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityPage } from '@shared/entity/entity-page/entity-page';
import { LanguagesService } from '../languages.service';

@Component({
  selector: 'app-languages-page',
  imports: [EntityPage],
  templateUrl: './languages-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguagesPage {
  protected readonly languagesService = inject(LanguagesService);

  protected readonly columns: TableColumn<Language>[] = [
    { header: 'Code', value: (language) => language.code },
    { header: 'Name', value: (language) => language.name },
    { header: 'Native name', value: (language) => language.nativeName },
    { header: 'Created', value: (language) => language.createdAt },
  ];
}
