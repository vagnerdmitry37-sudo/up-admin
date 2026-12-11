import {
  effect,
  inject,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
  untracked,
} from '@angular/core';
import { UserSettingsService } from '@core/user-settings.service';
import { TranslocoLoader, provideTransloco } from '@jsverse/transloco';
import { InterfaceLanguageService } from './interface-language.service';
import { languageCodes, loadTexts } from './languages';

class TextsLoader implements TranslocoLoader {
  getTranslation = async (code: string) => (await loadTexts(code)).texts;
}

export const provideInterfaceLanguage = () =>
  makeEnvironmentProviders([
    provideTransloco({
      config: {
        availableLangs: Object.values(languageCodes),
        defaultLang: languageCodes.English,
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TextsLoader,
    }),
    provideAppInitializer(() => {
      const interfaceLanguageService = inject(InterfaceLanguageService);
      const userSettingsService = inject(UserSettingsService);
      effect(() => {
        const language = userSettingsService.interfaceLanguage();
        if (!language) return;
        untracked(() => interfaceLanguageService.use(language));
      });
      return interfaceLanguageService.useRemembered();
    }),
  ]);
