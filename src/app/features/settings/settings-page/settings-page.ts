import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Theme } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { UserSettingsService } from '@core/user-settings.service';
import { SelectButton } from '@openng/optimus-ui/selectbutton';

@Component({
  selector: 'app-settings-page',
  imports: [FormsModule, SelectButton],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly userSettingsService = inject(UserSettingsService);

  protected readonly themes = inject(ReferenceDataService).themes;
  protected readonly theme = this.userSettingsService.theme;

  protected readonly selectTheme = (theme: Theme) => this.userSettingsService.selectTheme(theme);
}
