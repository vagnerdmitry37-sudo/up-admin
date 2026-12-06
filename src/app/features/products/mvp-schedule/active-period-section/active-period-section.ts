import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { FormSection } from '@shared/form-section/form-section';

@Component({
  selector: 'app-active-period-section',
  imports: [DateTimeField, FormSection],
  templateUrl: './active-period-section.html',
  styleUrl: './active-period-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivePeriodSection {
  readonly activeFrom = input.required<FormControl<Date | null>>();
  readonly activeTo = input.required<FormControl<Date | null>>();
}
