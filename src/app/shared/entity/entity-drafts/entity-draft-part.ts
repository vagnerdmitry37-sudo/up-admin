import { Directive, effect, inject, input, untracked } from '@angular/core';
import { EntityForm } from '../entity-form/entity-form';
import { EntityDraftPart } from './entity-drafts';

@Directive({
  selector: '[appEntityDraftPart]',
})
export class EntityDraftPartDirective {
  readonly part = input.required<EntityDraftPart>({ alias: 'appEntityDraftPart' });

  constructor() {
    const entityForm = inject(EntityForm);
    effect((onCleanup) => {
      const part = this.part();
      onCleanup(untracked(() => entityForm.addPart(part)));
    });
  }
}
