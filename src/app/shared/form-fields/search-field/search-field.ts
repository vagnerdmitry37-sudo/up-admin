import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { AutoComplete, AutoCompleteCompleteEvent } from '@openng/optimus-ui/autocomplete';
import { Observable, Subject, catchError, of, switchMap } from 'rxjs';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

@Component({
  selector: 'app-search-field',
  imports: [TranslocoPipe, ReactiveFormsModule, AutoComplete, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './search-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchField<T> {
  search = input.required<(query: string) => Observable<T[]>>();
  optionLabel = input.required<(option: T) => string>();
  multiple = input(false);

  field = inject(FormField);
  private queries = new Subject<string>();
  suggestions = toSignal(
    this.queries.pipe(switchMap((query) => this.search()(query).pipe(catchError(() => of([]))))),
    { initialValue: [] },
  );

  complete = (event: AutoCompleteCompleteEvent) => this.queries.next(event.query);
}
