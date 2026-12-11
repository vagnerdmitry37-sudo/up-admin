import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReferenceDataService } from '@core/reference-data.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { switchMap, startWith } from 'rxjs';
import { FormLayout } from '@shared/form-layout/form-layout';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { EveryDaySchedule } from '../every-day-schedule/every-day-schedule';
import { ScheduleFormGroup } from '../schedule-form-value';
import { SpecificDatesSchedule } from '../specific-dates-schedule/specific-dates-schedule';
import { WeekdaysSchedule } from '../weekdays-schedule/weekdays-schedule';

@Component({
  selector: 'app-schedule-form',
  imports: [
    TranslocoPipe,
    EveryDaySchedule,
    FormLayout,
    SelectField,
    SpecificDatesSchedule,
    WeekdaysSchedule,
  ],
  templateUrl: './schedule-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleForm {
  form = input.required<ScheduleFormGroup>();

  availabilities = inject(ReferenceDataService).scheduleAvailabilities;

  availability = toSignal(
    toObservable(this.form).pipe(
      switchMap(({ controls: { availability } }) =>
        availability.valueChanges.pipe(startWith(availability.value)),
      ),
    ),
  );
}
