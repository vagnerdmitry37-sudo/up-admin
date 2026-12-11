import { InterfaceLanguage } from '@core/api/models';

interface InterfaceLanguageEntry {
  code: string;
  locale: string;
  direction: 'ltr' | 'rtl';
  load: () => Promise<Pick<typeof import('./english'), 'texts' | 'componentTexts'>>;
}

export const interfaceLanguages: Record<InterfaceLanguage, InterfaceLanguageEntry> = {
  English: { code: 'en', locale: 'en-GB', direction: 'ltr', load: () => import('./english') },
  Russian: { code: 'ru', locale: 'ru-RU', direction: 'ltr', load: () => import('./russian') },
  Czech: { code: 'cs', locale: 'cs-CZ', direction: 'ltr', load: () => import('./czech') },
};

const entries = Object.entries(interfaceLanguages) as [InterfaceLanguage, InterfaceLanguageEntry][];

const entryOf = (code: string) => entries.find(([, entry]) => entry.code === code);

export const languageCodes = entries.map(([, entry]) => entry.code);

export const languageOf = (code: string): InterfaceLanguage | undefined => entryOf(code)?.[0];

export const localeOf = (code: string) =>
  entryOf(code)?.[1].locale ?? interfaceLanguages.English.locale;

export const loadTexts = (code: string) =>
  (entryOf(code)?.[1] ?? interfaceLanguages.English).load();
