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
  label = input.required<string>();
  icon = input.required<string>();
  action = input.required<Action>();

  link = computed(() => {
    const action = this.action();
    return 'link' in action ? action.link() : undefined;
  });

  run = () => {
    const action = this.action();
    return 'run' in action ? action.run() : undefined;
  };
}
