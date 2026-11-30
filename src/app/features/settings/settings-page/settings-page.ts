import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { Theme } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { UserSettingsService } from '@core/user-settings.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { registerSettingsPageActions } from './settings-page-actions';

@Component({
  selector: 'app-settings-page',
  imports: [EntityForm, SelectField],
  providers: [EntityDrafts],
  templateUrl: './settings-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly userSettingsService = inject(UserSettingsService);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly themes = inject(ReferenceDataService).themes;
  protected readonly settings = this.userSettingsService.settings;
  protected readonly form = this.formBuilder.group({
    theme: this.formBuilder.control<Theme>('Light'),
  });

  constructor() {
    registerSettingsPageActions({
      save: () => this.userSettingsService.update(this.form.getRawValue()),
    });
  }
}
