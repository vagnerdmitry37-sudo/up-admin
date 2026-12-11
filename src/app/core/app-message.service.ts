import { Injectable, inject } from '@angular/core';
import { MessageService } from '@openng/optimus-ui/api';

@Injectable({ providedIn: 'root' })
export class AppMessageService {
  private messageService = inject(MessageService);

  error = (summary: string, detail: string) =>
    this.messageService.add({ severity: 'error', summary, detail });

  success = (summary: string, detail: string) =>
    this.messageService.add({ severity: 'success', summary, detail });
}
