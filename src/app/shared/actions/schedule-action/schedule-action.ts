import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { LinkAction } from '@shared/actions/action.service';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';

@Component({
  selector: 'app-schedule-action',
  imports: [ImmediateAction],
  templateUrl: './schedule-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleAction {
  readonly action = input.required<LinkAction>();

  protected readonly label = 'Schedule';
  protected readonly icon = OpenngIcons.CALENDAR_CLOCK;
}
