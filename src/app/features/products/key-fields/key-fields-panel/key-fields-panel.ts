import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { ProductKeyFields, ProductStatus } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { Badge } from '@openng/optimus-ui/badge';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { PageTitle } from '@shared/page-title/page-title';
import { filter } from 'rxjs';
import { keyFieldsFormGroup, toKeyFieldsFormValue } from '../key-fields-form-value';
import { KeyFieldsService } from '../key-fields.service';
import { productStatusSeverity } from '../product-statuses';

@Component({
  selector: 'app-key-fields-panel',
  imports: [ReactiveFormsModule, Badge, SelectButton, PageTitle],
  templateUrl: './key-fields-panel.html',
  styleUrl: './key-fields-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KeyFieldsPanel {
  productId = input.required<string>();

  private keyFieldsService = inject(KeyFieldsService);
  private referenceDataService = inject(ReferenceDataService);

  productStatuses = computed(() =>
    this.referenceDataService
      .productStatuses()
      .map((option) => ({ ...option, severity: productStatusSeverity[option.value] })),
  );
  keyFields = this.keyFieldsService.keyFields(this.productId);

  form = keyFieldsFormGroup(inject(NonNullableFormBuilder));

  constructor() {
    effect(() => {
      if (this.keyFields.hasValue()) {
        const keyFields = this.keyFields.value();
        untracked(() => this.showSaved(keyFields));
      }
    });

    this.form.controls.status.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((status) => this.saveStatus(status));

    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.refresh());
  }

  private showSaved = (keyFields: ProductKeyFields) =>
    this.form.reset(toKeyFieldsFormValue(keyFields), { emitEvent: false });

  private refresh = () => {
    if (!this.keyFields.isLoading()) this.keyFields.reload();
  };

  private async saveStatus(status: ProductStatus | null): Promise<void> {
    if (!status || !this.keyFields.hasValue() || status === this.keyFields.value().status) return;
    try {
      this.keyFields.set(await this.keyFieldsService.save(this.productId(), { status }));
    } finally {
      if (this.keyFields.hasValue()) this.showSaved(this.keyFields.value());
    }
  }
}
