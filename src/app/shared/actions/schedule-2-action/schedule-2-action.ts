import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { LinkAction } from '@shared/actions/action.service';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';

@Component({
  selector: 'app-schedule-2-action',
  imports: [ImmediateAction],
  templateUrl: './schedule-2-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Schedule2Action {
  readonly action = input.required<LinkAction>();

  protected readonly label = 'Schedule 2';
  protected readonly icon = OpenngIcons.CALENDAR_CLOCK;
}
