import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Customer, Order } from '@core/api/models';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { EditorLink } from '@shared/entity/entity-list/entity-list-actions';
import { FormSection } from '@shared/form-section/form-section';
import { orderItemColumns } from '../items/order-item-columns';
import { OrderItemsService } from '../items/order-items.service';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'app-order-form',
  imports: [SearchField, EntityForm, EntityList, FormSection],
  templateUrl: './order-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderForm {
  order = input<Order>();
  copyOf = input<Order>();

  private formBuilder = inject(NonNullableFormBuilder);
  private orderItemsService = inject(OrderItemsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private entityDrafts = inject(EntityDrafts);

  searchCustomers = inject(OrdersService).searchCustomers;
  customerLabel = (customer: Customer) => `${customer.name} · ${customer.email}`;
  form = this.formBuilder.group({
    customer: this.formBuilder.control<Customer | null>(null, Validators.required),
  });
  itemColumns = orderItemColumns;
  itemsApi = computed(() => {
    const orderId = this.order()?.id;
    return orderId ? this.orderItemsService.forOrder(orderId) : undefined;
  });
  itemEditorQueryParams = computed(() => ({ order: this.order()?.id }));
  itemEditorLink: EditorLink = (queryParams) =>
    this.router.createUrlTree(['items'], { relativeTo: this.route.parent, queryParams });
  canOpenItemEditor = computed(() => !this.entityDrafts.hasChanges());
}
