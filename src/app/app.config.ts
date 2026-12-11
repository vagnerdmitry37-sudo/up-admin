import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  ErrorHandler,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  TitleStrategy,
  provideRouter,
  withAutoCleanupInjectors,
  withComponentInputBinding,
} from '@angular/router';
import { AppTitleStrategy } from '@core/app-title-strategy';
import { AppErrorHandler } from '@core/app-error-handler';
import { authInterceptor } from '@core/auth.interceptor';
import { pageLoadingInterceptor } from '@core/page-loading';
import { requestErrorInterceptor } from '@core/request-error.interceptor';
import { provideBackAction } from '@core/back-action';
import { provideInterfaceLanguage } from '@core/interface-language/provide-interface-language';
import { NoirPreset } from '@core/noir-preset';
import { SessionService } from '@core/session.service';
import { DARK_THEME_CLASS, provideTheme } from '@core/theme';
import { MessageService } from '@openng/optimus-ui/api';
import { provideOptimus } from '@openng/optimus-ui/config';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: AppErrorHandler },
    provideRouter(routes, withComponentInputBinding(), withAutoCleanupInjectors()),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
    provideHttpClient(
      withInterceptors([requestErrorInterceptor, pageLoadingInterceptor, authInterceptor]),
    ),
    provideOptimus({
      theme: { preset: NoirPreset, options: { darkModeSelector: `.${DARK_THEME_CLASS}` } },
    }),
    provideTheme(),
    provideInterfaceLanguage(),
    MessageService,
    provideBackAction(),
    provideAppInitializer(() => inject(SessionService).restore()),
  ],
};
