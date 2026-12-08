import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Duration } from '../duration/duration';
import { OverrideValue, Overrides } from '../overrides/overrides';

@Component({
  selector: 'app-specific-dates-schedule',
  imports: [Duration, Overrides],
  templateUrl: './specific-dates-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecificDatesSchedule {
  durationMinutes = signal<number | null>(null);
  departureDates = signal<OverrideValue[]>([]);
}
