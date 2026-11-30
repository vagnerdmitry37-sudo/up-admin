import { DOCUMENT, effect, inject, provideAppInitializer } from '@angular/core';
import { UserSettingsService } from './user-settings.service';

export const DARK_THEME_CLASS = 'app-dark';

export const provideTheme = () =>
  provideAppInitializer(() => {
    const root = inject(DOCUMENT).documentElement;
    const userSettingsService = inject(UserSettingsService);
    effect(() =>
      root.classList.toggle(DARK_THEME_CLASS, userSettingsService.settings()?.theme === 'Dark'),
    );
  });
