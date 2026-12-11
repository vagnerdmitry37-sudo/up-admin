import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { User } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { injectLocalize } from '@core/interface-language/localize';
import { ReferenceDataService } from '@core/reference-data.service';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { userStatusSeverity } from '../user-statuses';
import { UsersService } from '../users.service';

@Component({
  selector: 'app-users-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './users-page.html',
  styleUrl: './users-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersPage {
  private localize = injectLocalize();
  private usersService = inject(UsersService);
  private referenceDataService = inject(ReferenceDataService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<User>[] = [
    { header: 'fields.firstName', value: (user) => user.firstName ?? '' },
    { header: 'fields.lastName', value: (user) => user.lastName ?? '' },
    { header: 'fields.email', value: (user) => user.email ?? '' },
    {
      header: 'fields.status',
      value: (user) => this.referenceDataService.userStatusLabel(user.status),
      badge: (user) => userStatusSeverity[user.status],
    },
    { header: 'fields.created', value: (user) => this.localize.dateTime(user.createdAt) },
  ];

  selection = signal<User[]>([]);
  rows = lazyRows<User>(() => this.usersService.list);
  loading = this.rows.isLoading;

  private selectedIds = computed(() => this.selection().map((user) => user.id));
  private selectedUser = computed(() =>
    this.selection().length === 1 ? this.selection()[0] : undefined,
  );
  private hasSelection = computed(() => this.selection().length > 0);
  private hasOneSelected = computed(() => this.selectedUser() !== undefined);
  private hasNoSelection = computed(() => this.selection().length === 0);

  constructor() {
    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: { run: this.deleteSelected, visible: this.hasSelection },
    }));
  }

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['editor'], { relativeTo: this.route, queryParams });

  private createLink = () => this.editorLink({});

  private editLink = () => {
    const user = this.selectedUser();
    return user ? this.editorLink({ id: user.id }) : null;
  };

  private deleteSelected = async () => {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    await this.usersService.delete(ids);
    this.selection.set([]);
    this.rows.reload();
  };
}
