import { ContentLanguage } from '@core/api/models';

export const defaultLanguageCode = (languages: readonly ContentLanguage[]) =>
  languages.find((language) => language.isDefault)?.code ?? '';

export const languageOptions = (languages: readonly ContentLanguage[], defaultSuffix: string) =>
  languages.map((language) => ({
    label: `${language.code} · ${language.name}${language.isDefault ? ` ${defaultSuffix}` : ''}`,
    value: language.code,
  }));
