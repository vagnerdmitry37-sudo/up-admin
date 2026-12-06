import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MvpScheduleAvailability } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { DatesForm } from '../dates-form/dates-form';
import { EveryDayForm } from '../every-day-form/every-day-form';
import { WeekdaysForm } from '../weekdays-form/weekdays-form';

@Component({
  selector: 'app-mvp-schedule-2-form',
  imports: [DatesForm, EntityForm, EveryDayForm, SelectField, WeekdaysForm],
  templateUrl: './mvp-schedule-2-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpSchedule2Form {
  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly availabilities = inject(ReferenceDataService).mvpScheduleAvailabilities;

  protected readonly form = this.formBuilder.group({
    availability: this.formBuilder.control<MvpScheduleAvailability | null>(
      null,
      Validators.required,
    ),
  });

  protected readonly availability = toSignal(this.form.controls.availability.valueChanges, {
    initialValue: this.form.controls.availability.value,
  });
}
