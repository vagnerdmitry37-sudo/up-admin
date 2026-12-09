import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { VehicleForm } from '../vehicle-form/vehicle-form';
import { VehiclesService } from '../vehicles.service';

@Component({
  selector: 'app-vehicles-edit-page',
  imports: [EntityEditPage, VehicleForm],
  templateUrl: './vehicles-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiclesEditPage {
  id = input<string>();
  copy = input<string>();

  vehiclesService = inject(VehiclesService);
  languages = this.vehiclesService.languages();
}
