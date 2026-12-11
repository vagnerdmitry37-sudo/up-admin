import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionButton } from '@shared/actions/action-button/action-button';
import { RunAction } from '@shared/actions/action.service';
import { ButtonRing } from '@shared/button-ring/button-ring';
import { Hold } from '@shared/hold/hold';
import { HoldRing } from '@shared/hold-ring/hold-ring';
import { AppMotion } from '@shared/motion/motion';

const HOLD_MS = 800;

@Component({
  selector: 'app-confirmed-action',
  imports: [TranslocoPipe, AppMotion, ActionButton, ButtonRing, Hold, HoldRing],
  templateUrl: './confirmed-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmedAction {
  label = input.required<string>();
  icon = input.required<string>();
  action = input.required<RunAction>();
  holdDuration = input(HOLD_MS);

  loading = signal(false);

  busyChange = output<boolean>();

  constructor() {
    effect(() => this.busyChange.emit(this.loading()));
  }

  async run(): Promise<void> {
    this.loading.set(true);
    try {
      await this.action().run();
    } finally {
      this.loading.set(false);
    }
  }
}
