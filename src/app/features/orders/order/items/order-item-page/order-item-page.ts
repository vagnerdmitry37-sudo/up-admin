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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderItem } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { OrderItemForm } from '../order-item-form/order-item-form';
import {
  CompleteOrderItemFormValue,
  orderItemFormGroup,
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

  constructor() {
    effect(() => {
      const item = this.loaded()?.item;
      if (item) {
        untracked(() => this.draft.reset(toOrderItemFormValue(item)));
      }
    });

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
    const value = this.form.getRawValue() as CompleteOrderItemFormValue;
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
