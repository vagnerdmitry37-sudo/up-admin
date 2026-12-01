import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { LanguageForm } from '../language-form/language-form';
import { LanguagesService } from '../languages.service';

@Component({
  selector: 'app-languages-edit-page',
  imports: [EntityEditPage, LanguageForm],
  templateUrl: './languages-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguagesEditPage {
  readonly id = input<string>();
  readonly copy = input<string>();

  protected readonly languagesService = inject(LanguagesService);
}
