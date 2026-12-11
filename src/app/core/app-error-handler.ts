import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, Injectable, inject } from '@angular/core';
import { translateText } from '@core/interface-language/translate';
import { AppMessageService } from '@core/app-message.service';

@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private messageService = inject(AppMessageService);

  handleError(error: unknown): void {
    console.error(error);
    if (error instanceof HttpErrorResponse) return;
    this.messageService.error('errors.unexpected', translateText('errors.unexpectedDetail'));
  }
}
