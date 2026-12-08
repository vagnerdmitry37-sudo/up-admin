import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { OverrideValue, Overrides } from '../overrides/overrides';

@Component({
  selector: 'app-every-day-schedule',
  imports: [ActivePeriod, FormSection, MultiTimeField, Overrides],
  templateUrl: './every-day-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EveryDaySchedule {
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
  overrides = signal<OverrideValue[]>([]);

  departureTimes = inject(NonNullableFormBuilder).control<string[] | null>([]);
}
