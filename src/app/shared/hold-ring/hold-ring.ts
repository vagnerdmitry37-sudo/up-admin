import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const CIRCUMFERENCE = 2 * Math.PI * 20;

@Component({
  selector: 'app-hold-ring',
  templateUrl: './hold-ring.html',
  styleUrl: './hold-ring.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'percent()',
  },
})
export class HoldRing {
  progress = input.required<number>();

  circumference = CIRCUMFERENCE;
  percent = computed(() => Math.min(100, Math.max(1, Math.ceil(this.progress() * 100))));
  dashOffset = computed(() => CIRCUMFERENCE * (1 - Math.min(1, this.progress())));
}
