import { Injectable, computed, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { ReferenceData } from '@core/api/models';

@Injectable({ providedIn: 'root' })
export class ReferenceDataService {
  private readonly referenceData = inject(ApiClient).resource<ReferenceData>(
    () => 'reference-data',
  );

  readonly productTypes = computed(() => this.referenceData.value()?.productTypes ?? []);
  readonly productStatuses = computed(() => this.referenceData.value()?.productStatuses ?? []);
  readonly pricingTypes = computed(() => this.referenceData.value()?.pricingTypes ?? []);
  readonly themes = computed(() => this.referenceData.value()?.themes ?? []);
  readonly daysOfWeek = computed(() => this.referenceData.value()?.daysOfWeek ?? []);
  readonly mvpScheduleAvailabilities = computed(
    () => this.referenceData.value()?.mvpScheduleAvailabilities ?? [],
  );
}
