import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Overrides } from '../overrides/overrides';
import { ScheduleFormGroup } from '../schedule-form-value';

@Component({
  selector: 'app-specific-dates-schedule',
  imports: [TranslocoPipe, Overrides],
  templateUrl: './specific-dates-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecificDatesSchedule {
  form = input.required<ScheduleFormGroup>();
}
