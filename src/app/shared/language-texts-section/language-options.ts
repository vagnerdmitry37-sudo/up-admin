import { ContentLanguage } from '@core/api/models';

export const defaultLanguageCode = (languages: readonly ContentLanguage[]) =>
  languages.find((language) => language.isDefault)?.code ?? '';
