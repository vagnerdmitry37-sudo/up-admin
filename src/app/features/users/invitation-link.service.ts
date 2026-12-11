import { Injectable, inject } from '@angular/core';
import { AppMessageService } from '@core/app-message.service';
import { UsersService } from './users.service';

const invitationLink = (userId: string, token: string) =>
  `${location.origin}/accept-invitation?${new URLSearchParams({ userId, token })}`;

@Injectable({ providedIn: 'root' })
export class InvitationLinkService {
  private usersService = inject(UsersService);
  private appMessageService = inject(AppMessageService);

  async copy(userId: string): Promise<void> {
    const { token } = await this.usersService.createInvitation(userId);
    await navigator.clipboard.writeText(invitationLink(userId, token));
    this.appMessageService.success(
      'Invitation link copied',
      'Send it to the user. It works once and expires in 1 day.',
    );
  }
}
