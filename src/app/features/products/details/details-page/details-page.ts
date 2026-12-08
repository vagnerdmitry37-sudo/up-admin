import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductDetails } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { DetailsForm } from '../details-form/details-form';
import { CompleteDetailsFormValue } from '../details-form-value';
import { DetailsService } from '../details.service';

interface LoadedDetails {
  product?: ProductDetails;
  copyOf?: ProductDetails;
}

@Component({
  selector: 'app-details-page',
  imports: [DetailsForm],
  providers: [EntityDrafts],
  templateUrl: './details-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailsPage implements OnInit {
  productId = input<string>();
  copy = input<string>();

  private detailsService = inject(DetailsService);
  private entityDrafts = inject(EntityDrafts);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  currencies = this.detailsService.currencies();
  languages = this.detailsService.languages();
  details = signal<LoadedDetails | undefined>(undefined);

  constructor() {
    inject(ActionService).register(() => ({
      save: {
        run: this.save,
        request: { entity: 'product', operation: 'save' },
        visible: this.entityDrafts.canSave,
      },
    }));
  }

  ngOnInit() {
    const id = this.productId();
    const copy = this.copy();
    if (id) {
      this.load(id, (product) => ({ product }));
    } else if (copy) {
      this.load(copy, (copyOf) => ({ copyOf }));
    } else {
      this.details.set({});
    }
  }

  private load = (id: string, detailsOf: (product: ProductDetails) => LoadedDetails) =>
    this.detailsService
      .product(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((product) => {
        if (product) {
          this.details.set(detailsOf(product));
        }
      });

  private save = async () => {
    const value = this.entityDrafts.value() as CompleteDetailsFormValue | undefined;
    if (!value) {
      return;
    }
    const id = this.details()?.product?.id;
    const saved = id
      ? await this.detailsService.update({ ...value, id })
      : await this.detailsService.create(value);
    if (!saved) {
      return;
    }
    this.details.set({ product: saved });
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { productId: saved.id, copy: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
