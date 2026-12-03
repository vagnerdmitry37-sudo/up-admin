import { Directive, TemplateRef, inject, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

export interface LanguageTextsControls<G extends AbstractControl> {
  readonly controls: Record<string, G>;
}

export interface LanguageTextsContext<G extends AbstractControl> {
  readonly $implicit: G;
}

@Directive({ selector: 'ng-template[appLanguageTexts]' })
export class LanguageTexts<G extends AbstractControl = AbstractControl> {
  readonly appLanguageTexts = input.required<LanguageTextsControls<G>>();
  readonly template = inject<TemplateRef<LanguageTextsContext<G>>>(TemplateRef);

  static ngTemplateContextGuard<G extends AbstractControl>(
    directive: LanguageTexts<G>,
    context: unknown,
  ): context is LanguageTextsContext<G> {
    return Boolean(context);
  }
}
