import { computed, inject } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface SettingsPageActionsOptions {
  readonly save: () => Promise<unknown>;
}

export const registerSettingsPageActions = (page: SettingsPageActionsOptions) => {
  const entityDrafts = inject(EntityDrafts);
  const cannotSave = computed(() => !entityDrafts.hasChanges() || !entityDrafts.allChangesValid());

  inject(ActionService).register(() => ({
    save: {
      run: page.save,
      disabled: cannotSave,
      request: { entity: 'setting', operation: 'save' },
    },
  }));
};
