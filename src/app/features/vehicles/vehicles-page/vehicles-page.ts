import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Vehicle } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { VehiclesService } from '../vehicles.service';

@Component({
  selector: 'app-vehicles-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './vehicles-page.html',
  styleUrl: './vehicles-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiclesPage {
  private vehiclesService = inject(VehiclesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<Vehicle>[] = [
    { header: 'fields.image', image: (vehicle) => vehicle.thumbnailUrl },
    { header: 'fields.name', value: (vehicle) => vehicle.name },
    { header: 'fields.passengers', value: (vehicle) => String(vehicle.passengerCapacity) },
    { header: 'fields.largeSuitcases', value: (vehicle) => String(vehicle.largeSuitcases) },
    { header: 'fields.smallSuitcases', value: (vehicle) => String(vehicle.smallSuitcases) },
  ];

  selection = signal<Vehicle[]>([]);
  rows = lazyRows<Vehicle>(() => this.vehiclesService.list);
  loading = this.rows.isLoading;

  private selectedIds = computed(() => this.selection().map((vehicle) => vehicle.id));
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

  move = ({ row, target }: TableRowMove<Vehicle>) =>
    this.vehiclesService.move(row.id, target.id).catch(() => this.rows.reload());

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
    await this.vehiclesService.delete(ids);
    this.selection.set([]);
    this.rows.reload();
  };
}
