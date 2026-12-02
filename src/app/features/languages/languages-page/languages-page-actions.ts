import { inject } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface LanguagesPageActionsOptions {
  readonly saveDefaultLanguage: () => Promise<unknown>;
}

export const registerLanguagesPageActions = (page: LanguagesPageActionsOptions) => {
  const entityDrafts = inject(EntityDrafts);

  inject(ActionService).register(() => ({
    save: {
      run: page.saveDefaultLanguage,
      request: { entity: 'language', operation: 'save' },
      visible: entityDrafts.canSave,
    },
  }));
};
