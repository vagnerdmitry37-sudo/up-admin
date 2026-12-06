import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MvpSchedule2Form } from '../mvp-schedule-2-form/mvp-schedule-2-form';

@Component({
  selector: 'app-mvp-schedule-2-page',
  imports: [MvpSchedule2Form],
  templateUrl: './mvp-schedule-2-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpSchedule2Page {
  readonly product = input<string>('');
}
