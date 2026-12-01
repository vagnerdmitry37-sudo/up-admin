import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { RequestState } from '@core/request-tracker/tracked-request';
import { ActionButton } from '@shared/actions/action-button/action-button';
import { RunAction } from '@shared/actions/action.service';
import { ButtonRing } from '@shared/button-ring/button-ring';
import { Hold } from '@shared/hold/hold';
import { HoldRing } from '@shared/hold-ring/hold-ring';
import { AppMotion } from '@shared/motion/motion';
import { Outcome, outcomeLook } from '@shared/outcome/outcome';

const HOLD_MS = 800;

const IDLE: RequestState = { loading: false, error: null };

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

  private readonly requestTracker = inject(RequestTracker);
  private readonly ring = viewChild.required(ButtonRing);
  private readonly outcome = signal<Outcome | undefined>(undefined);

  private readonly state = computed(() => {
    const request = this.action().request;
    return request ? this.requestTracker.track(request.entity, request.operation)() : IDLE;
  });

  protected readonly loading = computed(() => this.state().loading);

  protected readonly look = outcomeLook(this.outcome, () => this.ring().spinning());

  protected readonly blocked = computed(
    () => Boolean(this.look()) || this.loading() || (this.action().disabled?.() ?? false),
  );

  protected async run(): Promise<void> {
    this.outcome.set(undefined);
    try {
      await this.action().run();
    } finally {
      this.outcome.set(this.state().error ? 'failed' : 'succeeded');
    }
  }
}
