import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { ActivePeriod } from '../active-period/active-period';
import { Overrides } from '../overrides/overrides';
import { ScheduleFormGroup } from '../schedule-form-value';

@Component({
  selector: 'app-every-day-schedule',
  imports: [TranslocoPipe, ActivePeriod, FormSection, MultiTimeField, Overrides],
  templateUrl: './every-day-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EveryDaySchedule {
  form = input.required<ScheduleFormGroup>();
}
