import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ProductStatus } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { Badge } from '@openng/optimus-ui/badge';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { PageTitle } from '@shared/page-title/page-title';
import { ProductState } from '../product-state.service';
import { productStatusSeverity } from '../product-statuses';

@Component({
  selector: 'app-product-header',
  imports: [TranslocoPipe, ReactiveFormsModule, Badge, SelectButton, PageTitle],
  templateUrl: './product-header.html',
  styleUrl: './product-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductHeader {
  private productState = inject(ProductState);
  private referenceDataService = inject(ReferenceDataService);

  name = this.productState.name;
  status = this.productState.status;
  statusControl = new FormControl<ProductStatus | null>(null);
  productStatuses = computed(() =>
    this.referenceDataService
      .productStatuses()
      .map((option) => ({ ...option, severity: productStatusSeverity[option.value] })),
  );

  constructor() {
    effect(() => {
      const status = this.status();
      untracked(() => this.showSaved(status));
    });

    this.statusControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((status) => this.saveStatus(status));
  }

  private showSaved = (status: ProductStatus | undefined) =>
    this.statusControl.reset(status ?? null, { emitEvent: false });

  private async saveStatus(status: ProductStatus | null): Promise<void> {
    if (!status || status === this.status()) return;
    try {
      await this.productState.updateStatus(status);
    } finally {
      this.showSaved(this.status());
    }
  }
}
