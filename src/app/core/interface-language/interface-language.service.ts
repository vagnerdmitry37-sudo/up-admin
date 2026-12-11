import { DOCUMENT, Injectable, computed, inject } from '@angular/core';
import { InterfaceLanguage } from '@core/api/models';
import { TranslocoService } from '@jsverse/transloco';
import { Optimus } from '@openng/optimus-ui/config';
import { firstValueFrom } from 'rxjs';
import { interfaceLanguages, languageOf, loadTexts } from './languages';

const STORAGE_KEY = 'up-interface-language';

@Injectable({ providedIn: 'root' })
export class InterfaceLanguageService {
  private translocoService = inject(TranslocoService);
  private optimus = inject(Optimus);
  private document = inject(DOCUMENT);
  private requested?: InterfaceLanguage;

  code = this.translocoService.activeLang;
  language = computed(() => languageOf(this.code()) ?? 'English');

  useRemembered = () => this.use(this.remembered());

  async use(language: InterfaceLanguage): Promise<void> {
    this.requested = language;
    const { code, direction } = interfaceLanguages[language];
    const [{ componentTexts }] = await Promise.all([
      loadTexts(code),
      firstValueFrom(this.translocoService.load(code)),
    ]);
    if (this.requested !== language) return;
    this.optimus.setTranslation(componentTexts);
    this.translocoService.setActiveLang(code);
    this.document.documentElement.lang = code;
    this.document.documentElement.dir = direction;
    localStorage.setItem(STORAGE_KEY, code);
  }

  private remembered = (): InterfaceLanguage =>
    languageOf(localStorage.getItem(STORAGE_KEY) ?? '') ??
    languageOf(navigator.language.split('-')[0]) ??
    'English';
}
