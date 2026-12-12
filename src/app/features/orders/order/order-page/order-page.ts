import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { OrderItem } from '@core/api/models';
import { injectLocalize } from '@core/interface-language/localize';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableRowMove } from '@shared/data-table/data-table';
import { RowsPage, lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { formDraft } from '@shared/form-draft/form-draft';
import { FormSection } from '@shared/form-section/form-section';
import { of } from 'rxjs';
import { orderItemColumns } from '../items/order-item-columns';
import { OrderItemsService } from '../items/order-items.service';
import { OrderForm } from '../order-form/order-form';
import { CompleteOrderFormValue, orderFormGroup, toOrderFormValue } from '../order-form-value';
import { OrderService } from '../order.service';

const NO_ITEMS: RowsPage<OrderItem> = { items: [], totalRecords: 0 };

@Component({
  selector: 'app-order-page',
  imports: [TranslocoPipe, DataTable, EmptyState, FormSection, OrderForm],
  templateUrl: './order-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderPage {
  id = input<string>();

  private orderService = inject(OrderService);
  private orderItemsService = inject(OrderItemsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  order = this.orderService.order(this.id);
  orderId = computed(() => (this.order.hasValue() ? this.order.value().id : undefined));
  loaded = computed(() => !this.id() || this.order.hasValue());

  form = orderFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  itemColumns = orderItemColumns(injectLocalize());
  itemSelection = signal<OrderItem[]>([]);
  itemRows = lazyRows<OrderItem>(() => {
    const orderId = this.orderId();
    return (first, rows) =>
      orderId ? this.orderItemsService.list(orderId, first, rows) : of(NO_ITEMS);
  });
  itemsLoading = this.itemRows.isLoading;

  private selectedItemIds = computed(() => this.itemSelection().map((item) => item.id));
  private selectedItemId = computed(() =>
    this.selectedItemIds().length === 1 ? this.selectedItemIds()[0] : undefined,
  );
  private canOpenItemEditor = computed(() => Boolean(this.orderId()) && !this.draft.hasChanges());
  private canCreateItem = computed(
    () => this.canOpenItemEditor() && this.selectedItemIds().length === 0,
  );
  private canEditItem = computed(
    () => this.canOpenItemEditor() && this.selectedItemId() !== undefined,
  );
  private hasItemSelection = computed(() => this.selectedItemIds().length > 0);

  constructor() {
    effect(() => {
      if (!this.order.hasValue()) return;
      const order = this.order.value();
      untracked(() => this.draft.reset(toOrderFormValue(order)));
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
      create: { link: this.createItemLink, visible: this.canCreateItem },
      edit: { link: this.editItemLink, visible: this.canEditItem },
      delete: { run: this.deleteSelectedItems, visible: this.hasItemSelection },
    }));
  }

  moveItem = ({ row, target }: TableRowMove<OrderItem>) => {
    const orderId = this.orderId();
    if (!orderId) return;
    return this.orderItemsService
      .move(orderId, row.id, target.id)
      .catch(() => this.itemRows.reload());
  };

  private itemEditorLink = (queryParams: Params) =>
    this.router.createUrlTree(['items'], {
      relativeTo: this.route.parent,
      queryParams: { order: this.orderId(), ...queryParams },
    });

  private createItemLink = () => this.itemEditorLink({});

  private editItemLink = () => {
    const id = this.selectedItemId();
    return id ? this.itemEditorLink({ id }) : null;
  };

  private deleteSelectedItems = async () => {
    const orderId = this.orderId();
    const ids = this.selectedItemIds();
    if (!orderId || ids.length === 0) return;
    await this.orderItemsService.delete(orderId, ids);
    this.itemSelection.set([]);
    this.itemRows.reload();
  };

  private save = async () => {
    if (!this.form.valid) return;
    const value = this.form.getRawValue() as CompleteOrderFormValue;
    const id = this.orderId();
    const saved = id
      ? await this.orderService.update({ ...value, id })
      : await this.orderService.create(value);
    if (!saved) return;
    this.order.set(saved);
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
