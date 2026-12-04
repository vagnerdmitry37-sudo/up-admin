import { DOCUMENT, DestroyRef, effect, inject, provideAppInitializer, signal } from '@angular/core';
import { UserSettingsService } from './user-settings.service';

export const DARK_THEME_CLASS = 'app-dark';

const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

const watchSystemDark = () => {
  const systemDark = inject(DOCUMENT).defaultView!.matchMedia(SYSTEM_DARK_QUERY);
  const isSystemDark = signal(systemDark.matches);
  const updateSystemDark = (event: MediaQueryListEvent) => isSystemDark.set(event.matches);
  systemDark.addEventListener('change', updateSystemDark);
  inject(DestroyRef).onDestroy(() => systemDark.removeEventListener('change', updateSystemDark));
  return isSystemDark.asReadonly();
};

export const provideTheme = () =>
  provideAppInitializer(() => {
    const root = inject(DOCUMENT).documentElement;
    const userSettingsService = inject(UserSettingsService);
    const isSystemDark = watchSystemDark();
    effect(() => {
      const theme = userSettingsService.theme();
      root.classList.toggle(
        DARK_THEME_CLASS,
        theme === 'Dark' || (theme === 'System' && isSystemDark()),
      );
    });
  });
