import { DestroyRef, Directive, inject, input, output, signal } from '@angular/core';

const HOLD_MS = 800;

@Directive({
  selector: '[appHold]',
  exportAs: 'appHold',
  host: {
    style: 'touch-action: none; user-select: none; -webkit-touch-callout: none',
    '(pointerdown)': 'start($event)',
    '(pointerup)': 'cancel()',
    '(pointerleave)': 'cancel()',
    '(pointercancel)': 'cancel()',
    '(keydown.enter)': '$event.preventDefault(); start($event)',
    '(keydown.space)': '$event.preventDefault(); start($event)',
    '(keyup.enter)': 'cancel()',
    '(keyup.space)': 'cancel()',
    '(focusout)': 'cancel()',
    '(contextmenu)': '$event.preventDefault()',
  },
})
export class Hold {
  readonly holdDuration = input(HOLD_MS);
  readonly holdDisabled = input(false);
  readonly held = output<void>();

  private readonly holdProgress = signal<number | undefined>(undefined);
  readonly progress = this.holdProgress.asReadonly();
  private frame = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancel());
  }

  protected start(event: Event): void {
    const secondaryButton = event instanceof MouseEvent && event.button !== 0;
    const repeatedKey = event instanceof KeyboardEvent && event.repeat;
    if (
      this.holdDisabled() ||
      this.holdProgress() !== undefined ||
      secondaryButton ||
      repeatedKey
    ) {
      return;
    }
    if (event instanceof PointerEvent && event.target instanceof Element) {
      event.target.releasePointerCapture(event.pointerId);
    }
    const startedAt = performance.now();
    const advance = (now: number) => {
      const progress = (now - startedAt) / this.holdDuration();
      if (progress >= 1) {
        this.cancel();
        this.held.emit();
        return;
      }
      this.holdProgress.set(progress);
      this.frame = requestAnimationFrame(advance);
    };
    this.holdProgress.set(0);
    this.frame = requestAnimationFrame(advance);
  }

  protected cancel(): void {
    cancelAnimationFrame(this.frame);
    this.holdProgress.set(undefined);
  }
}
