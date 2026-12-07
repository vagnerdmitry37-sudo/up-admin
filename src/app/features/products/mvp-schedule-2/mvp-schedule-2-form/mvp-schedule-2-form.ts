import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MvpSchedule, MvpScheduleAvailability } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { SpecificDatesSchedule } from '../specific-dates-schedule/specific-dates-schedule';
import { EveryDaySchedule } from '../every-day-schedule/every-day-schedule';
import { toMvpSchedule2FormValue } from '../mvp-schedule-2-form-value';
import { WeekdaysSchedule } from '../weekdays-schedule/weekdays-schedule';

@Component({
  selector: 'app-mvp-schedule-2-form',
  imports: [EntityForm, EveryDaySchedule, SelectField, SpecificDatesSchedule, WeekdaysSchedule],
  templateUrl: './mvp-schedule-2-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpSchedule2Form {
  schedule = input<MvpSchedule | null>(null);

  private formBuilder = inject(NonNullableFormBuilder);

  availabilities = inject(ReferenceDataService).mvpScheduleAvailabilities;

  form = this.formBuilder.group({
    availability: this.formBuilder.control<MvpScheduleAvailability | null>(
      null,
      Validators.required,
    ),
  });

  formValue = computed(() => toMvpSchedule2FormValue(this.schedule()));

  availability = toSignal(this.form.controls.availability.valueChanges, {
    initialValue: this.form.controls.availability.value,
  });
}
