import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export const registerPlanActions = (productId: () => string | undefined) => {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);

  const canOpenPlan = computed(() => Boolean(productId()) && !entityDrafts.hasChanges());

  const planLink = () =>
    router.createUrlTree(['plan'], {
      relativeTo: route.parent,
      queryParams: { product: productId() },
    });

  inject(ActionService).register(() => ({
    plan: { link: planLink, visible: canOpenPlan },
  }));
};
