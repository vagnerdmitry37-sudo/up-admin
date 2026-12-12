import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe } from '@jsverse/transloco';
import { ProductDetails, ScheduledDeparture } from '@core/api/models';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ReferenceDataService } from '@core/reference-data.service';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';
import { Row } from '@shared/row/row';
import { map, startWith, switchMap } from 'rxjs';
import {
  BookingWindow,
  datesWithoutDepartures,
  departureTimeOptions,
} from '../order-item-departures';
import { MIN_PASSENGERS, OrderItemFormGroup, ProductOption } from '../order-item-form-value';
import { OrderItemsService } from '../order-items.service';

@Component({
  selector: 'app-order-item-form',
  imports: [
    TranslocoPipe,
    FormLayout,
    FormSection,
    Row,
    SearchField,
    NumberField,
    DateTimeField,
    SelectField,
    TextField,
    TextareaField,
  ],
  templateUrl: './order-item-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemForm {
  form = input.required<OrderItemFormGroup>();
  product = input<ProductDetails>();
  departures = input<ScheduledDeparture[]>([]);
  bookingWindow = input.required<BookingWindow>();

  private contentLanguagesState = inject(ContentLanguagesState);
  private orderItemsService = inject(OrderItemsService);
  productTypes = inject(ReferenceDataService).productTypes;

  productLabel = (product: ProductOption) => product.name;
  minPassengers = MIN_PASSENGERS;

  private formValue = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) =>
        form.valueChanges.pipe(
          startWith(null),
          map(() => form.getRawValue()),
          map(({ productType, departureDate, departureTime }) => ({
            productType,
            departureDate,
            departureTime,
          })),
        ),
      ),
    ),
    { initialValue: { productType: null, departureDate: null, departureTime: null } },
  );

  searchProducts = computed(() => {
    const productType = this.formValue().productType;
    return (query: string) => this.orderItemsService.searchProducts(query, productType);
  });

  disabledDates = computed(() => datesWithoutDepartures(this.departures(), this.bookingWindow()));

  departureTimeOptions = computed(() =>
    departureTimeOptions(
      this.departures(),
      this.formValue().departureDate,
      this.formValue().departureTime,
    ),
  );

  meetingPointOptions = computed(() => {
    const languageCode = this.contentLanguagesState.defaultLanguage()?.code ?? '';
    return (this.product()?.meetingPoints ?? []).map((meetingPoint) => ({
      value: meetingPoint.id,
      label: meetingPoint.name[languageCode] ?? Object.values(meetingPoint.name)[0] ?? '',
    }));
  });
}
