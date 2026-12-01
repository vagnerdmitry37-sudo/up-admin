import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ActionButton } from '@shared/actions/action-button/action-button';
import { Action } from '@shared/actions/action.service';

@Component({
  selector: 'app-immediate-action',
  imports: [ActionButton],
  templateUrl: './immediate-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImmediateAction {
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly action = input.required<Action>();

  protected readonly link = computed(() => {
    const action = this.action();
    return 'link' in action ? action.link() : undefined;
  });

  protected readonly run = () => {
    const action = this.action();
    return 'run' in action ? action.run() : undefined;
  };
}
