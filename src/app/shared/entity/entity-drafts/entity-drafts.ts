import { Injectable, Signal, computed, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';

export interface EntityDraft {
  readonly form: FormGroup;
  readonly changed: Signal<boolean>;
  readonly valid: Signal<boolean>;
}

@Injectable()
export class EntityDrafts {
  private readonly draft = signal<EntityDraft | undefined>(undefined);

  readonly hasChanges = computed(() => this.draft()?.changed() ?? false);
  readonly canSave = computed(() => this.hasChanges() && (this.draft()?.valid() ?? false));

  value = () => this.draft()?.form.getRawValue() as object | undefined;

  register = (draft: EntityDraft) => {
    this.draft.set(draft);
    return () => this.draft.update((current) => (current === draft ? undefined : current));
  };
}
