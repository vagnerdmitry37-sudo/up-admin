import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ReferenceDataService } from '@core/reference-data.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { Row } from '@shared/row/row';
import { ActivePeriod } from '../active-period/active-period';
import { Overrides } from '../overrides/overrides';
import { ScheduleFormGroup } from '../schedule-form-value';

const DAYS_PER_ROW = 2;

@Component({
  selector: 'app-weekdays-schedule',
  imports: [TranslocoPipe, MultiTimeField, ActivePeriod, Overrides, FormSection, Row],
  templateUrl: './weekdays-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysSchedule {
  form = input.required<ScheduleFormGroup>();

  private daysOfWeek = inject(ReferenceDataService).daysOfWeek;

  dayPairs = computed(() => {
    const days = this.daysOfWeek();
    return days.flatMap((day, index) =>
      index % DAYS_PER_ROW === 0 ? [days.slice(index, index + DAYS_PER_ROW)] : [],
    );
  });
}
