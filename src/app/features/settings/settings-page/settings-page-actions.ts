import { inject } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface SettingsPageActionsOptions {
  readonly save: () => Promise<unknown>;
}

export const registerSettingsPageActions = (page: SettingsPageActionsOptions) => {
  const entityDrafts = inject(EntityDrafts);

  inject(ActionService).register(() => ({
    save: {
      run: page.save,
      request: { entity: 'setting', operation: 'save' },
      visible: entityDrafts.canSave,
    },
  }));
};
