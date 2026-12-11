import { Injectable, inject } from '@angular/core';
import { TextKey } from '@core/interface-language/interface-texts';
import { injectTranslate } from '@core/interface-language/translate';
import { MessageService } from '@openng/optimus-ui/api';

@Injectable({ providedIn: 'root' })
export class AppMessageService {
  private messageService = inject(MessageService);
  private translate = injectTranslate();

  error = (summary: TextKey, detail: string) =>
    this.messageService.add({ severity: 'error', summary: this.translate(summary), detail });

  success = (summary: TextKey, detail: string) =>
    this.messageService.add({ severity: 'success', summary: this.translate(summary), detail });
}
