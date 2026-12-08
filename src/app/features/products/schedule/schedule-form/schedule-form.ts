import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Schedule } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { Duration } from '../duration/duration';
import { EveryDaySchedule } from '../every-day-schedule/every-day-schedule';
import { scheduleFormGroup, toScheduleFormValue } from '../schedule-form-value';
import { SpecificDatesSchedule } from '../specific-dates-schedule/specific-dates-schedule';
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

  availabilities = inject(ReferenceDataService).scheduleAvailabilities;

  form = scheduleFormGroup(inject(NonNullableFormBuilder));

  formValue = computed(() => toScheduleFormValue(this.schedule()));

  availability = toSignal(this.form.controls.availability.valueChanges, {
    initialValue: this.form.controls.availability.value,
  });
}
