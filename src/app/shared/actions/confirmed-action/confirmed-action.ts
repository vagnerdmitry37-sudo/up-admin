import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { RequestState } from '@core/request-tracker/tracked-request';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { ActionButton } from '@shared/actions/action-button/action-button';
import { Action } from '@shared/actions/action.service';
import { ButtonRing } from '@shared/button-ring/button-ring';
import { Hold } from '@shared/hold/hold';
import { HoldRing } from '@shared/hold-ring/hold-ring';

type ActionOutcome = 'succeeded' | 'failed';

const OUTCOME_SHOWN_MS = 1500;

const HOLD_MS = 800;

const IDLE: RequestState = { loading: false, error: null };

const outcomeLooks = {
  succeeded: { icon: OpenngIcons.CHECK, status: 'done' },
  failed: { icon: OpenngIcons.TIMES, status: 'failed' },
} as const;

@Component({
  selector: 'app-confirmed-action',
  imports: [ActionButton, ButtonRing, Hold, HoldRing],
  templateUrl: './confirmed-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmedAction {
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly action = input.required<Action>();
  readonly holdDuration = input(HOLD_MS);

  private readonly requestTracker = inject(RequestTracker);
  private readonly ring = viewChild.required(ButtonRing);
  private readonly outcome = signal<ActionOutcome | undefined>(undefined);

  private readonly state = computed(() => {
    const request = this.action().request;
    return request ? this.requestTracker.track(request.entity, request.operation)() : IDLE;
  });

  protected readonly loading = computed(() => this.state().loading);

  protected readonly look = computed(() => {
    const outcome = this.ring().spinning() ? undefined : this.outcome();
    return outcome ? outcomeLooks[outcome] : undefined;
  });

  protected readonly blocked = computed(
    () => Boolean(this.look()) || this.loading() || (this.action().disabled?.() ?? false),
  );

  constructor() {
    effect((onCleanup) => {
      if (this.look()) {
        const timer = setTimeout(() => this.outcome.set(undefined), OUTCOME_SHOWN_MS);
        onCleanup(() => clearTimeout(timer));
      }
    });
  }

  protected async run(): Promise<void> {
    this.outcome.set(undefined);
    try {
      await this.action().run();
    } finally {
      this.outcome.set(this.state().error ? 'failed' : 'succeeded');
    }
  }
}
