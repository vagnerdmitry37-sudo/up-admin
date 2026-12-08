import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Schedule, ScheduleAvailability } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { SpecificDatesSchedule } from '../specific-dates-schedule/specific-dates-schedule';
import { Duration } from '../duration/duration';
import { EveryDaySchedule } from '../every-day-schedule/every-day-schedule';
import { toScheduleFormValue } from '../schedule-form-value';
import { WeekdaysSchedule } from '../weekdays-schedule/weekdays-schedule';

@Component({
  selector: 'app-schedule-form',
  imports: [
    Duration,
    EntityForm,
    EveryDaySchedule,
    SelectField,
    SpecificDatesSchedule,
    WeekdaysSchedule,
  ],
  templateUrl: './schedule-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleForm {
  schedule = input<Schedule | null>(null);

  private formBuilder = inject(NonNullableFormBuilder);

  availabilities = inject(ReferenceDataService).scheduleAvailabilities;

  form = this.formBuilder.group({
    availability: this.formBuilder.control<ScheduleAvailability | null>(
      'Weekdays',
      Validators.required,
    ),
  });

  durationMinutes = signal<number | null>(null);

  formValue = computed(() => toScheduleFormValue(this.schedule()));

  availability = toSignal(this.form.controls.availability.valueChanges, {
    initialValue: this.form.controls.availability.value,
  });
}
