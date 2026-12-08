import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DayOfWeek } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { FormControl, NonNullableFormBuilder } from '@angular/forms';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { Duration } from '../duration/duration';
import { OverrideValue, Overrides } from '../overrides/overrides';
import { WeekdayPicker } from './weekday-picker/weekday-picker';
import { Row } from '@shared/row/row';

@Component({
  selector: 'app-weekdays-schedule',
  imports: [MultiTimeField, ActivePeriod, Duration, Overrides, FormSection, WeekdayPicker, Row],
  templateUrl: './weekdays-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysSchedule {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
  days = signal<DayOfWeek[]>([]);
  overrides = signal<OverrideValue[]>([]);

  private formBuilder = inject(NonNullableFormBuilder);

  departureTimeControls = this.formBuilder.record<FormControl<string[] | null>>({});

  timesControl = (key: string) => {
    if (!this.departureTimeControls.contains(key)) {
      this.departureTimeControls.addControl(key, this.formBuilder.control<string[] | null>([]), {
        emitEvent: false,
      });
    }
    return this.departureTimeControls.controls[key];
  };

  private daysOfWeek = inject(ReferenceDataService).daysOfWeek;

  selectedDays = computed(() => this.daysOfWeek().filter((day) => this.days().includes(day.value)));
}
