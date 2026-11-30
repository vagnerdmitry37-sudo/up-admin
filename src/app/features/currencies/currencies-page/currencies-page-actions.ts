import { computed, inject } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface CurrenciesPageActionsOptions {
  readonly saveBaseCurrency: () => Promise<unknown>;
}

export const registerCurrenciesPageActions = (page: CurrenciesPageActionsOptions) => {
  const entityDrafts = inject(EntityDrafts);
  const cannotSave = computed(() => !entityDrafts.hasChanges() || !entityDrafts.allChangesValid());

  inject(ActionService).register(() => ({
    save: {
      run: page.saveBaseCurrency,
      disabled: cannotSave,
      request: { entity: 'currency', operation: 'save' },
    },
  }));
};
