import { inject } from '@angular/core';
import { TranslocoService, translate } from '@jsverse/transloco';
import { TextKey } from './interface-texts';

type TextParams = Record<string, string | number>;

export const translateText = (key: TextKey, params?: TextParams): string => translate(key, params);

export const injectTranslate = () => {
  const translocoService = inject(TranslocoService);
  return (key: TextKey, params?: TextParams): string => {
    translocoService.activeLang();
    return translocoService.translate(key, params);
  };
};
