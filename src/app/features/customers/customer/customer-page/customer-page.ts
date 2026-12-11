import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { CustomerForm } from '../customer-form/customer-form';
import { customerFormGroup, toCustomerFormValue } from '../customer-form-value';
import { CustomerService } from '../customer.service';

@Component({
  selector: 'app-customer-page',
  imports: [CustomerForm],
  templateUrl: './customer-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPage {
  id = input<string>();

  private customerService = inject(CustomerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  customer = this.customerService.customer(this.id);
  loaded = computed(() => !this.id() || this.customer.hasValue());

  form = customerFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  constructor() {
    effect(() => {
      if (!this.customer.hasValue()) return;
      const customer = this.customer.value();
      untracked(() => this.draft.reset(toCustomerFormValue(customer)));
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  private save = async () => {
    if (!this.form.valid) return;
    const value = this.form.getRawValue();
    const id = this.customer.value()?.id;
    const saved = id
      ? await this.customerService.update({ ...value, id })
      : await this.customerService.create(value);
    if (!saved) return;
    this.customer.set(saved);
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
