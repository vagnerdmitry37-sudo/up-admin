import { Injectable, Signal, computed, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';

export interface EntityDraft {
  readonly tabId: string;
  readonly form: FormGroup;
  readonly changed: Signal<boolean>;
  readonly valid: Signal<boolean>;
}

@Injectable()
export class EntityDrafts {
  private readonly drafts = signal<readonly EntityDraft[]>([]);

  readonly changed = computed(() => this.drafts().filter((draft) => draft.changed()));
  readonly hasChanges = computed(() => this.changed().length > 0);
  readonly allChangesValid = computed(() => this.changed().every((draft) => draft.valid()));

  register = (draft: EntityDraft) => {
    this.drafts.update((drafts) => [...drafts, draft]);
    return () => this.drafts.update((drafts) => drafts.filter((each) => each !== draft));
  };
}
