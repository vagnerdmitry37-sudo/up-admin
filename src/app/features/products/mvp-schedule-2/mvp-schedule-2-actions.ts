import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export const registerMvpSchedule2Actions = (productId: () => string | undefined) => {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);

  const canOpenSchedule2 = computed(() => Boolean(productId()) && !entityDrafts.hasChanges());

  const schedule2Link = () =>
    router.createUrlTree(['schedule-2'], {
      relativeTo: route.parent,
      queryParams: { product: productId() },
    });

  inject(ActionService).register(() => ({
    schedule2: { link: schedule2Link, visible: canOpenSchedule2 },
  }));
};
