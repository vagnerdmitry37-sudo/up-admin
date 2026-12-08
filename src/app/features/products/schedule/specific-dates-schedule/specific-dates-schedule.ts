import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OverrideValue, Overrides } from '../overrides/overrides';

@Component({
  selector: 'app-specific-dates-schedule',
  imports: [Overrides],
  templateUrl: './specific-dates-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecificDatesSchedule {
  departureDates = signal<OverrideValue[]>([]);
}
