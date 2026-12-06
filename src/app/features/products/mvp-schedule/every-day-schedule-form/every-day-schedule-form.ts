import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TimeField } from '@shared/form-fields/time-field/time-field';
import { FormSection } from '@shared/form-section/form-section';
import { ActivePeriodSection } from '../active-period-section/active-period-section';
import { EveryDayGroup } from './every-day-schedule';

@Component({
  selector: 'app-every-day-schedule-form',
  imports: [ActivePeriodSection, FormSection, TimeField],
  templateUrl: './every-day-schedule-form.html',
  styleUrl: './every-day-schedule-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EveryDayScheduleForm {
  readonly group = input.required<EveryDayGroup>();
}
