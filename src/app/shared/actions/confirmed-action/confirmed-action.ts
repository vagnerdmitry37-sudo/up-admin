import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ActionButton } from '@shared/actions/action-button/action-button';
import { RunAction } from '@shared/actions/action.service';
import { ButtonRing } from '@shared/button-ring/button-ring';
import { Hold } from '@shared/hold/hold';
import { HoldRing } from '@shared/hold-ring/hold-ring';
import { AppMotion } from '@shared/motion/motion';
import { Outcome, outcomeLook } from '@shared/outcome/outcome';

const HOLD_MS = 800;

@Component({
  selector: 'app-confirmed-action',
  imports: [AppMotion, ActionButton, ButtonRing, Hold, HoldRing],
  templateUrl: './confirmed-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmedAction {
  label = input.required<string>();
  icon = input.required<string>();
  action = input.required<RunAction>();
  holdDuration = input(HOLD_MS);

  private ring = viewChild.required(ButtonRing);
  private outcome = signal<Outcome | undefined>(undefined);

  loading = signal(false);

  look = outcomeLook(this.outcome, () => this.ring().spinning());

  blocked = computed(() => Boolean(this.look()) || this.loading());

  private busy = computed(() => this.loading() || this.ring().spinning() || Boolean(this.look()));

  busyChange = output<boolean>();

  constructor() {
    effect(() => this.busyChange.emit(this.busy()));
  }

  async run(): Promise<void> {
    this.outcome.set(undefined);
    this.loading.set(true);
    try {
      await this.action().run();
      this.outcome.set('succeeded');
    } catch (error) {
      this.outcome.set('failed');
      throw error;
    } finally {
      this.loading.set(false);
    }
  }
}
