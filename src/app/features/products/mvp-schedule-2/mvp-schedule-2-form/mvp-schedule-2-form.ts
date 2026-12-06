import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MvpSchedule, MvpScheduleAvailability } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { DatesForm } from '../dates-form/dates-form';
import { EveryDayForm } from '../every-day-form/every-day-form';
import { toMvpSchedule2FormValue } from '../mvp-schedule-2-form-value';
import { WeekdaysForm } from '../weekdays-form/weekdays-form';

const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 10080;

@Component({
  selector: 'app-mvp-schedule-2-form',
  imports: [DatesForm, EntityForm, EveryDayForm, NumberField, SelectField, WeekdaysForm],
  templateUrl: './mvp-schedule-2-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpSchedule2Form {
  readonly schedule = input<MvpSchedule | null>(null);

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly availabilities = inject(ReferenceDataService).mvpScheduleAvailabilities;

  protected readonly minDurationMinutes = MIN_DURATION_MINUTES;

  protected readonly form = this.formBuilder.group({
    availability: this.formBuilder.control<MvpScheduleAvailability | null>(
      null,
      Validators.required,
    ),
    durationMinutes: this.formBuilder.control<number | null>(null, [
      Validators.min(MIN_DURATION_MINUTES),
      Validators.max(MAX_DURATION_MINUTES),
    ]),
  });

  protected readonly formValue = computed(() => toMvpSchedule2FormValue(this.schedule()));

  protected readonly availability = toSignal(this.form.controls.availability.valueChanges, {
    initialValue: this.form.controls.availability.value,
  });
}
