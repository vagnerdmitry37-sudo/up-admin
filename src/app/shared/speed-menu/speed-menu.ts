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
  items = input.required<MenuItem[]>();
  direction = input.required<SpeedMenuDirection>();
  label = input.required<string>();
  icon = input.required<string>();
  expanded = input(false, { transform: booleanAttribute });
  actionsVisible = input(true, { transform: booleanAttribute });
  loading = input(false);
  failure = input<unknown>(null);

  pressed = output<MouseEvent>();

  itemTemplate = contentChild.required<TemplateRef<{ $implicit: MenuItem }>>('item');

  private ring = viewChild(ButtonRing);
  private outcome = linkedSignal<Outcome | undefined>(() =>
    this.failure() ? 'failed' : undefined,
  );

  look = outcomeLook(this.outcome, () => this.ring()?.spinning() ?? false);

  slots = computed(() => [
    ...this.items(),
    ...Array.from({ length: SLOT_COUNT - this.items().length }, (): MenuItem => ({
      visible: false,
    })),
  ]);

  position = computed(() => ({
    position: 'absolute',
    bottom: 0,
    [this.direction() === 'up-left' ? 'right' : 'left']: 0,
  }));
}
