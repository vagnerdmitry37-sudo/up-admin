import { AppMotion } from '@shared/motion/motion';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  signal,
  untracked,
} from '@angular/core';
import { ProgressSpinner } from '@openng/optimus-ui/progressspinner';

const ROTATION_MS = 2000;

@Component({
  selector: 'app-button-ring',
  imports: [AppMotion, ProgressSpinner],
  templateUrl: './button-ring.html',
  styleUrl: './button-ring.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonRing {
  readonly loading = input(false);

  protected readonly rotationDuration = `${ROTATION_MS}ms`;
  private readonly spinningState = signal(false);
  readonly spinning = this.spinningState.asReadonly();
  private spinningSince = 0;

  constructor() {
    effect((onCleanup) => {
      if (this.loading()) {
        if (!untracked(this.spinningState)) {
          this.spinningSince = Date.now();
          this.spinningState.set(true);
        }
        return;
      }
      const untilFullRotation = this.spinningSince + ROTATION_MS - Date.now();
      const timer = setTimeout(() => this.spinningState.set(false), Math.max(untilFullRotation, 0));
      onCleanup(() => clearTimeout(timer));
    });
  }
}
