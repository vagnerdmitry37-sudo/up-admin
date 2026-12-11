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
import { InterfaceLanguage, Theme } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { SessionService } from '@core/session.service';
import { UserSettingsService } from '@core/user-settings.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { ActionService } from '@shared/actions/action.service';
import { AppButton } from '@shared/button/button';
import { formDraft } from '@shared/form-draft/form-draft';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';
import { UserForm } from '@shared/user-form/user-form';
import { toUserFormValue, userFormGroup } from '@shared/user-form/user-form-value';
import { ProfileService } from '../profile.service';
import { themeIcons } from '../theme-icons';

@Component({
  selector: 'app-profile-page',
  imports: [TranslocoPipe, AppButton, FormLayout, FormSection, FormsModule, SelectButton, UserForm],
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
  form = userFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  private referenceDataService = inject(ReferenceDataService);
  themes = this.referenceDataService.themes;
  theme = this.userSettingsService.theme;
  interfaceLanguages = this.referenceDataService.interfaceLanguages;
  interfaceLanguage = this.userSettingsService.interfaceLanguage;

  themeIcon = OpenngIcons.PALETTE;
  languageIcon = OpenngIcons.LANGUAGE;
  logoutIcon = OpenngIcons.SIGN_OUT;
  loggingOut = signal(false);

  constructor() {
    this.form.controls.email.disable();

    effect(() => {
      if (!this.profile.hasValue()) return;
      const profile = this.profile.value();
      untracked(() => this.draft.reset(toUserFormValue(profile)));
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  iconOf = (theme: Theme) => themeIcons[theme];

  selectTheme = (theme: Theme) => this.userSettingsService.selectTheme(theme);

  selectInterfaceLanguage = (language: InterfaceLanguage) =>
    this.userSettingsService.selectInterfaceLanguage(language);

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
    const { firstName, lastName, photo } = this.form.getRawValue();
    const saved = await this.profileService.update({ firstName, lastName });
    this.profile.set(photo ? await this.profileService.updatePhoto(photo) : saved);
  };
}
