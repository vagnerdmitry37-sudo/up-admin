import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { InvitationLinkService } from '../invitation-link.service';
import { UsersService } from '../users.service';

@Component({
  selector: 'app-users-page',
  imports: [DataTable, EmptyState],
  templateUrl: './users-page.html',
  styleUrl: './users-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersPage {
  private usersService = inject(UsersService);
  private invitationLinkService = inject(InvitationLinkService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<User>[] = [
    { header: 'First name', value: (user) => user.firstName ?? '' },
    { header: 'Last name', value: (user) => user.lastName ?? '' },
    { header: 'Email', value: (user) => user.email ?? '' },
    {
      header: 'Status',
      value: (user) => (user.isPending ? 'Pending' : 'Active'),
      badge: (user) => (user.isPending ? 'warn' : 'success'),
    },
    { header: 'Created', value: (user) => user.createdAt },
  ];

  selection = signal<User[]>([]);
  rows = lazyRows<User>(() => this.usersService.list);
  loading = this.rows.isLoading;

  private hasNoSelection = computed(() => this.selection().length === 0);
  private pendingUser = computed(() => this.selection().find((user) => user.isPending));
  private hasPendingSelected = computed(() => this.pendingUser() !== undefined);

  constructor() {
    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      invite: { run: this.copyInvitationLink, visible: this.hasPendingSelected },
    }));
  }

  private createLink = () => this.router.createUrlTree(['editor'], { relativeTo: this.route });

  private copyInvitationLink = async () => {
    const user = this.pendingUser();
    if (!user) return;
    await this.invitationLinkService.copy(user.id);
  };
}
