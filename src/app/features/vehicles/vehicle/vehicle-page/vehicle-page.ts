import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { VehicleForm } from '../vehicle-form/vehicle-form';
import { vehicleFormGroup, toVehicleFormValue } from '../vehicle-form-value';
import { VehicleService } from '../vehicle.service';

@Component({
  selector: 'app-vehicle-page',
  imports: [VehicleForm],
  templateUrl: './vehicle-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiclePage {
  id = input<string>();

  private vehicleService = inject(VehicleService);
  private formBuilder = inject(NonNullableFormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  vehicle = this.vehicleService.vehicle(this.id);
  private languages = inject(ContentLanguagesState).languages;
  loaded = computed(() => !this.id() || this.vehicle.hasValue());

  form = computed(() => {
    const languages = this.languages();
    return languages ? vehicleFormGroup(this.formBuilder, languages) : undefined;
  });
  private draft = formDraft(this.form);

  constructor() {
    effect(() => {
      const form = this.form();
      if (!form || !this.vehicle.hasValue()) return;
      const vehicle = this.vehicle.value();
      untracked(() => this.draft.reset(toVehicleFormValue(vehicle)));
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  private save = async () => {
    const form = this.form();
    if (!form?.valid) return;
    const value = form.getRawValue();
    const id = this.vehicle.value()?.id;
    const saved = id
      ? await this.vehicleService.update({ ...value, id })
      : await this.vehicleService.create(value);
    if (!saved) return;
    this.vehicle.set(saved);
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
