import { Injectable, Signal, computed, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';

export interface EntityDraft {
  form: FormGroup;
  changed: Signal<boolean>;
  valid: Signal<boolean>;
}

@Injectable()
export class EntityDrafts {
  private draft = signal<EntityDraft | undefined>(undefined);

  hasChanges = computed(() => this.draft()?.changed() ?? false);
  canSave = computed(() => this.hasChanges() && (this.draft()?.valid() ?? false));

  value = () => this.draft()?.form.getRawValue() as object | undefined;

  register = (draft: EntityDraft) => {
    this.draft.set(draft);
    return () => this.draft.update((current) => (current === draft ? undefined : current));
  };
}
