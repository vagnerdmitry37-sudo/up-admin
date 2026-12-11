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
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { InterfaceLanguageService } from './interface-language.service';
import { interfaceLanguages, languageCodes, loadTexts } from './languages';

class TextsLoader implements TranslocoLoader {
  getTranslation = async (code: string) => (await loadTexts(code)).texts;
}

export const provideInterfaceLanguage = () =>
  makeEnvironmentProviders([
    provideTransloco({
      config: {
        availableLangs: languageCodes,
        defaultLang: interfaceLanguages.English.code,
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TextsLoader,
    }),
    provideTranslocoLocale({
      langToLocaleMapping: Object.fromEntries(
        Object.values(interfaceLanguages).map(({ code, locale }) => [code, locale]),
      ),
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
