import { computed, inject } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface LanguagesPageActionsOptions {
  readonly saveDefaultLanguage: () => Promise<unknown>;
}

export const registerLanguagesPageActions = (page: LanguagesPageActionsOptions) => {
  const entityDrafts = inject(EntityDrafts);
  const cannotSave = computed(() => !entityDrafts.hasChanges() || !entityDrafts.allChangesValid());

  inject(ActionService).register(() => ({
    save: {
      run: page.saveDefaultLanguage,
      disabled: cannotSave,
      request: { entity: 'language', operation: 'save' },
    },
  }));
};
