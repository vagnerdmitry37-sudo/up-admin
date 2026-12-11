import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MeetingPoint } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { MeetingPointsService } from '../meeting-points.service';

@Component({
  selector: 'app-meeting-points-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './meeting-points-page.html',
  styleUrl: './meeting-points-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingPointsPage {
  private meetingPointsService = inject(MeetingPointsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<MeetingPoint>[] = [
    { header: 'fields.image', image: (meetingPoint) => meetingPoint.thumbnailUrl },
    { header: 'fields.name', value: (meetingPoint) => meetingPoint.name },
    { header: 'fields.mapLink', value: (meetingPoint) => meetingPoint.mapUrl },
  ];

  selection = signal<MeetingPoint[]>([]);
  rows = lazyRows<MeetingPoint>(() => this.meetingPointsService.list);
  loading = this.rows.isLoading;

  private selectedIds = computed(() => this.selection().map((meetingPoint) => meetingPoint.id));
  private selectedId = computed(() =>
    this.selectedIds().length === 1 ? this.selectedIds()[0] : undefined,
  );
  private hasSelection = computed(() => this.selectedIds().length > 0);
  private hasOneSelected = computed(() => this.selectedId() !== undefined);
  private hasNoSelection = computed(() => this.selectedIds().length === 0);

  constructor() {
    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: { run: this.deleteSelected, visible: this.hasSelection },
    }));
  }

  move = ({ row, target }: TableRowMove<MeetingPoint>) =>
    this.meetingPointsService.move(row.id, target.id).catch(() => this.rows.reload());

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['editor'], { relativeTo: this.route, queryParams });

  private createLink = () => this.editorLink({});

  private editLink = () => {
    const id = this.selectedId();
    return id ? this.editorLink({ id }) : null;
  };

  private deleteSelected = async () => {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    await this.meetingPointsService.delete(ids);
    this.selection.set([]);
    this.rows.reload();
  };
}
