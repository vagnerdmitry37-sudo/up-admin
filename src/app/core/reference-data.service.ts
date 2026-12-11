import { Injectable, computed, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { ReferenceData } from '@core/api/models';

@Injectable({ providedIn: 'root' })
export class ReferenceDataService {
  private referenceData = inject(ApiClient).resource<ReferenceData>(() => 'reference-data');

  productTypes = computed(() => this.referenceData.value()?.productTypes ?? []);
  productStatuses = computed(() => this.referenceData.value()?.productStatuses ?? []);
  themes = computed(() => this.referenceData.value()?.themes ?? []);
  userStatuses = computed(() => this.referenceData.value()?.userStatuses ?? []);
  daysOfWeek = computed(() => this.referenceData.value()?.daysOfWeek ?? []);
  scheduleAvailabilities = computed(() => this.referenceData.value()?.scheduleAvailabilities ?? []);
}
