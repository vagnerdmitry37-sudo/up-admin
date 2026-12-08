import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, NonNullableFormBuilder } from '@angular/forms';
import { ReferenceDataService } from '@core/reference-data.service';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { Row } from '@shared/row/row';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { Duration } from '../duration/duration';
import { OverrideValue, Overrides } from '../overrides/overrides';

const DAYS_PER_ROW = 2;

@Component({
  selector: 'app-weekdays-schedule',
  imports: [MultiTimeField, ActivePeriod, Duration, Overrides, FormSection, Row],
  templateUrl: './weekdays-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysSchedule {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
  overrides = signal<OverrideValue[]>([]);

  private daysOfWeek = inject(ReferenceDataService).daysOfWeek;

  dayPairs = computed(() => {
    const days = this.daysOfWeek();
    return days.flatMap((day, index) =>
      index % DAYS_PER_ROW === 0 ? [days.slice(index, index + DAYS_PER_ROW)] : [],
    );
  });

  private formBuilder = inject(NonNullableFormBuilder);

  departureTimes = this.formBuilder.record<FormControl<string[] | null>>({});

  timesControl = (day: string) => {
    if (!this.departureTimes.contains(day)) {
      this.departureTimes.addControl(day, this.formBuilder.control<string[] | null>([]), {
        emitEvent: false,
      });
    }
    return this.departureTimes.controls[day];
  };
}
