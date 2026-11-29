import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MenuItem } from '@openng/optimus-ui/api';
import { ButtonDirective, ButtonIcon } from '@openng/optimus-ui/button';
import { Ripple } from '@openng/optimus-ui/ripple';
import { SpeedDial } from '@openng/optimus-ui/speeddial';
import { ButtonRing } from '@shared/button-ring/button-ring';
import { AppMotion } from '@shared/motion/motion';
import { Outcome, outcomeLook } from '@shared/outcome/outcome';

export type SpeedMenuDirection = 'up-left' | 'up-right';

const SLOT_COUNT = 4;

@Component({
  selector: 'app-speed-menu',
  imports: [
    SpeedDial,
    ButtonDirective,
    ButtonIcon,
    Ripple,
    AppMotion,
    NgTemplateOutlet,
    ButtonRing,
  ],
  templateUrl: './speed-menu.html',
  styleUrl: './speed-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpeedMenu {
  readonly items = input.required<MenuItem[]>();
  readonly direction = input.required<SpeedMenuDirection>();
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly expanded = input(false, { transform: booleanAttribute });
  readonly actionsVisible = input(true, { transform: booleanAttribute });
  readonly loading = input(false);
  readonly failure = input<unknown>(null);

  readonly pressed = output<MouseEvent>();

  protected readonly itemTemplate =
    contentChild.required<TemplateRef<{ $implicit: MenuItem }>>('item');

  private readonly ring = viewChild(ButtonRing);
  private readonly outcome = linkedSignal<Outcome | undefined>(() =>
    this.failure() ? 'failed' : undefined,
  );

  protected readonly look = outcomeLook(this.outcome, () => this.ring()?.spinning() ?? false);

  protected readonly slots = computed(() => [
    ...this.items(),
    ...Array.from({ length: SLOT_COUNT - this.items().length }, (): MenuItem => ({
      visible: false,
    })),
  ]);

  protected readonly position = computed(() => ({
    position: 'absolute',
    bottom: 0,
    [this.direction() === 'up-left' ? 'right' : 'left']: 0,
  }));
}
