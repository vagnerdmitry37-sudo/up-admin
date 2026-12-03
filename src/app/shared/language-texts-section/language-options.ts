import { Language } from '@core/api/models';

export const defaultLanguageCode = (languages: readonly Language[]) =>
  languages.find((language) => language.isDefault)?.code ?? '';

export const languageOptions = (languages: readonly Language[]) =>
  languages.map((language) => ({
    label: `${language.code} · ${language.name}${language.isDefault ? ' (default)' : ''}`,
    value: language.code,
  }));
