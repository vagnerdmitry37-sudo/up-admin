import { Directive, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ValidationErrors } from '@angular/forms';
import { map, startWith, switchMap } from 'rxjs';

interface ControlState {
  touched: boolean;
  errors: ValidationErrors | null;
}

let nextId = 0;

@Directive({ selector: '[appFormField]' })
export class FormField {
  label = input.required<string>();
  control = input.required<FormControl<unknown>>();
  messages = input<Record<string, string>>({});

  inputId = `field-${nextId++}`;
  errorId = `${this.inputId}-error`;
  labelId = `${this.inputId}-label`;
  prefixId = `${this.inputId}-prefix`;
  suffixId = `${this.inputId}-suffix`;

  private state = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) =>
        control.events.pipe(
          startWith(null),
          map((): ControlState => ({ touched: control.touched, errors: control.errors })),
        ),
      ),
    ),
    { initialValue: { touched: false, errors: null } },
  );

  invalid = computed(() => this.state().touched && this.state().errors !== null);
  message = computed(() => {
    const { errors } = this.state();
    if (!this.invalid() || !errors) {
      return '';
    }
    return this.messages()[Object.keys(errors)[0]] ?? '';
  });
}

export const formFieldHost = { directive: FormField, inputs: ['label', 'control', 'messages'] };
