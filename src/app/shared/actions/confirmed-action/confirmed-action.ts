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
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly action = input.required<RunAction>();
  readonly holdDuration = input(HOLD_MS);

  private readonly ring = viewChild.required(ButtonRing);
  private readonly outcome = signal<Outcome | undefined>(undefined);

  protected readonly loading = signal(false);

  protected readonly look = outcomeLook(this.outcome, () => this.ring().spinning());

  protected readonly blocked = computed(() => Boolean(this.look()) || this.loading());

  private readonly busy = computed(
    () => this.loading() || this.ring().spinning() || Boolean(this.look()),
  );

  readonly busyChange = output<boolean>();

  constructor() {
    effect(() => this.busyChange.emit(this.busy()));
  }

  protected async run(): Promise<void> {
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
