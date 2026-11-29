import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { Action } from '@shared/actions/action.service';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';

@Component({
  selector: 'app-close-tab-action',
  imports: [ImmediateAction],
  templateUrl: './close-tab-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CloseTabAction {
  readonly action = input.required<Action>();

  protected readonly label = 'Close tab';
  protected readonly icon = OpenngIcons.TIMES_CIRCLE;
}
