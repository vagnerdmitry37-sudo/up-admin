import { inject } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface CurrenciesPageActionsOptions {
  readonly saveBaseCurrency: () => Promise<unknown>;
}

export const registerCurrenciesPageActions = (page: CurrenciesPageActionsOptions) => {
  const entityDrafts = inject(EntityDrafts);

  inject(ActionService).register(() => ({
    save: {
      run: page.saveBaseCurrency,
      request: { entity: 'currency', operation: 'save' },
      visible: entityDrafts.canSave,
    },
  }));
};
