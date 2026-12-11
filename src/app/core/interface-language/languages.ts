import { InterfaceLanguage } from '@core/api/models';

export const languageCodes: Record<InterfaceLanguage, string> = {
  English: 'en',
  Russian: 'ru',
  Czech: 'cs',
};

const textFiles: Record<
  string,
  () => Promise<Pick<typeof import('./english'), 'texts' | 'componentTexts'>>
> = {
  en: () => import('./english'),
  ru: () => import('./russian'),
  cs: () => import('./czech'),
};

export const languageOf = (code: string): InterfaceLanguage | undefined =>
  (Object.keys(languageCodes) as InterfaceLanguage[]).find(
    (language) => languageCodes[language] === code,
  );

export const loadTexts = (code: string) => textFiles[code]();
