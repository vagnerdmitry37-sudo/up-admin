import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderItem } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { distinctUntilChanged, map } from 'rxjs';
import { bookingWindow, toIsoDate } from '../order-item-departures';
import { OrderItemForm } from '../order-item-form/order-item-form';
import {
  orderItemFormGroup,
  sentValueOf,
  showPickupFieldsOf,
  toOrderItemFormValue,
} from '../order-item-form-value';
import { OrderItemsService } from '../order-items.service';

interface LoadedItem {
  item?: OrderItem;
}

@Component({
  selector: 'app-order-item-page',
  imports: [OrderItemForm],
  templateUrl: './order-item-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemPage implements OnInit {
  id = input<string>();
  order = input('');

  private orderItemsService = inject(OrderItemsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  loaded = signal<LoadedItem | undefined>(undefined);

  form = orderItemFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);
  bookingWindow = bookingWindow();

  private productId = toSignal(
    this.form.controls.product.valueChanges.pipe(
      map((product) => product?.id),
      distinctUntilChanged(),
    ),
  );

  product = rxResource({
    params: () => this.productId(),
    stream: ({ params }) => this.orderItemsService.product(params),
  });

  departures = rxResource({
    params: () => this.productId(),
    stream: ({ params }) =>
      this.orderItemsService.departures(
        params,
        toIsoDate(this.bookingWindow.from),
        toIsoDate(this.bookingWindow.to),
      ),
  });

  constructor() {
    effect(() => {
      const item = this.loaded()?.item;
      if (item) {
        untracked(() => this.draft.reset(toOrderItemFormValue(item)));
      }
    });

    effect(() => showPickupFieldsOf(this.form, this.product.value()));

    this.clearsDependentFieldsOnUserChange();

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  ngOnInit() {
    const id = this.id();
    if (id) {
      this.load(id);
    } else {
      this.loaded.set({});
    }
  }

  private clearsDependentFieldsOnUserChange() {
    const { productType, product, departureDate, departureTime, meetingPointId } =
      this.form.controls;
    const clearDeparture = () => {
      departureDate.setValue(null);
      departureTime.setValue(null);
      meetingPointId.setValue(null);
    };
    productType.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (!productType.dirty) return;
      product.setValue(null);
      clearDeparture();
    });
    product.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (product.dirty) clearDeparture();
    });
    departureDate.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (departureDate.dirty) departureTime.setValue(null);
    });
  }

  private load = (id: string) =>
    this.orderItemsService
      .get(this.order(), id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((item) => {
        if (item) {
          this.loaded.set({ item });
        }
      });

  private save = async () => {
    if (!this.form.valid) return;
    const value = sentValueOf(this.form);
    const id = this.loaded()?.item?.id;
    const saved = id
      ? await this.orderItemsService.update(this.order(), { ...value, id })
      : await this.orderItemsService.create(this.order(), value);
    if (!saved) return;
    this.loaded.set({ item: saved });
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
