import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Vehicle } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { VehiclesService } from '../vehicles.service';

@Component({
  selector: 'app-vehicles-page',
  imports: [EntityList],
  templateUrl: './vehicles-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiclesPage {
  protected readonly vehiclesService = inject(VehiclesService);

  protected readonly columns: TableColumn<Vehicle>[] = [
    { header: 'Image', image: (vehicle) => vehicle.thumbnailUrl },
    { header: 'Name', value: (vehicle) => vehicle.name },
    { header: 'Passengers', value: (vehicle) => String(vehicle.passengerCapacity) },
    { header: 'Large suitcases', value: (vehicle) => String(vehicle.largeSuitcases) },
    { header: 'Small suitcases', value: (vehicle) => String(vehicle.smallSuitcases) },
  ];
}
