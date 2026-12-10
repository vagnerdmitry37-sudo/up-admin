import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { ActionButton } from '@shared/actions/action-button/action-button';
import { Action } from '@shared/actions/action.service';
import { ButtonRing } from '@shared/button-ring/button-ring';

@Component({
  selector: 'app-immediate-action',
  imports: [ActionButton, ButtonRing],
  templateUrl: './immediate-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImmediateAction {
  label = input.required<string>();
  icon = input.required<string>();
  action = input.required<Action>();
  showActive = input(false);

  loading = signal(false);

  link = computed(() => {
    const action = this.action();
    return 'link' in action ? action.link() : undefined;
  });

  async run(): Promise<void> {
    const action = this.action();
    if (!('run' in action)) return;
    this.loading.set(true);
    try {
      await action.run();
    } finally {
      this.loading.set(false);
    }
  }
}
