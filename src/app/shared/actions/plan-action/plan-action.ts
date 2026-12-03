import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { LinkAction } from '@shared/actions/action.service';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';

@Component({
  selector: 'app-plan-action',
  imports: [ImmediateAction],
  templateUrl: './plan-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanAction {
  readonly action = input.required<LinkAction>();

  protected readonly label = 'Plan';
  protected readonly icon = OpenngIcons.LIST;
}
