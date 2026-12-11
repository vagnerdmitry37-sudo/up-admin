import { Injectable, computed, inject, linkedSignal } from '@angular/core';
import { ApiClient } from '@core/api-client';
import {
  OrderStatus,
  ProductStatus,
  ProductType,
  ReferenceData,
  UserStatus,
} from '@core/api/models';
import { InterfaceLanguageService } from '@core/interface-language/interface-language.service';

const labelOf = <Value extends string>(
  options: readonly { value: Value; label: string }[],
  value: Value,
) => options.find((option) => option.value === value)?.label ?? value;

@Injectable({ providedIn: 'root' })
export class ReferenceDataService {
  private interfaceLanguageService = inject(InterfaceLanguageService);

  private loaded = inject(ApiClient).resource<ReferenceData>(
    () => `reference-data?language=${this.interfaceLanguageService.language()}`,
  );

  private referenceData = linkedSignal<ReferenceData | undefined, ReferenceData | undefined>({
    source: () => (this.loaded.hasValue() ? this.loaded.value() : undefined),
    computation: (loaded, previous) => loaded ?? previous?.value,
  });

  productTypes = computed(() => this.referenceData()?.productTypes ?? []);
  productStatuses = computed(() => this.referenceData()?.productStatuses ?? []);
  orderStatuses = computed(() => this.referenceData()?.orderStatuses ?? []);
  themes = computed(() => this.referenceData()?.themes ?? []);
  userStatuses = computed(() => this.referenceData()?.userStatuses ?? []);
  interfaceLanguages = computed(() => this.referenceData()?.interfaceLanguages ?? []);
  daysOfWeek = computed(() => this.referenceData()?.daysOfWeek ?? []);
  scheduleAvailabilities = computed(() => this.referenceData()?.scheduleAvailabilities ?? []);

  productTypeLabel = (type: ProductType) => labelOf(this.productTypes(), type);
  productStatusLabel = (status: ProductStatus) => labelOf(this.productStatuses(), status);
  orderStatusLabel = (status: OrderStatus) => labelOf(this.orderStatuses(), status);
  userStatusLabel = (status: UserStatus) => labelOf(this.userStatuses(), status);
}
