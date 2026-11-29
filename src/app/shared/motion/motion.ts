import { Directive, input } from '@angular/core';

export type IconMotion = 'icon-swap' | 'icon-pop';

export type MotionName = 'slide' | 'scale' | 'pop' | 'fade' | IconMotion;

@Directive({
  selector: '[appMotion]',
  host: {
    '[animate.enter]': '`motion-${appMotion()}-enter`',
    '[animate.leave]': '`motion-${appMotion()}-leave`',
  },
})
export class AppMotion {
  readonly appMotion = input.required<MotionName>();
}
