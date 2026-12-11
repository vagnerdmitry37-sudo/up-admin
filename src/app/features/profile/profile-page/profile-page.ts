import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { FormsModule, NonNullableFormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { Theme } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { SessionService } from '@core/session.service';
import { UserSettingsService } from '@core/user-settings.service';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { ActionService } from '@shared/actions/action.service';
import { AppButton } from '@shared/button/button';
import { formDraft } from '@shared/form-draft/form-draft';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { profileFormGroup, toProfileFormValue } from '../profile-form-value';
import { ProfileService } from '../profile.service';
import { FormSection } from '@shared/form-section/form-section';
import { Row } from '@shared/row/row';

@Component({
  selector: 'app-profile-page',
  imports: [AppButton, FormLayout, FormsModule, SelectButton, TextField, FormSection, Row],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private profileService = inject(ProfileService);
  private userSettingsService = inject(UserSettingsService);
  private sessionService = inject(SessionService);
  private router = inject(Router);

  profile = this.profileService.profile();
  form = profileFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  themes = inject(ReferenceDataService).themes;
  theme = this.userSettingsService.theme;

  logoutIcon = OpenngIcons.SIGN_OUT;
  loggingOut = signal(false);

  constructor() {
    effect(() => {
      if (!this.profile.hasValue()) return;
      const profile = this.profile.value();
      untracked(() => this.draft.reset(toProfileFormValue(profile)));
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  selectTheme = (theme: Theme) => this.userSettingsService.selectTheme(theme);

  async logout(): Promise<void> {
    if (this.loggingOut()) return;
    this.loggingOut.set(true);
    try {
      await this.sessionService.logout();
      await this.router.navigateByUrl('/login');
    } finally {
      this.loggingOut.set(false);
    }
  }

  private save = async () => {
    if (!this.form.valid) return;
    const { firstName, lastName } = this.form.getRawValue();
    this.profile.set(await this.profileService.update({ firstName, lastName }));
  };
}
