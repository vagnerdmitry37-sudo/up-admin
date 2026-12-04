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
  readonly id = input<string>();
  readonly copy = input<string>();

  protected readonly vehiclesService = inject(VehiclesService);
  protected readonly languages = this.vehiclesService.languages();
}
