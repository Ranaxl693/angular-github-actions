import { Component, input } from '@angular/core';

/**
 * Text field. RuntimeUi passes inputs only, so consumers read the native `input`
 * event, which bubbles to the host element, the same way Button relies on `click`.
 */
@Component({
  selector: 'app-ui-input',
  template: `
    <label>
      <span>{{ label() }}</span>
      <input
        type="text"
        [value]="value()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
      />
    </label>
  `,
  styles: `
    label {
      display: grid;
      gap: 0.35rem;
      color: #182b49;
      font-weight: 600;
    }

    input {
      padding: 0.6rem 0.75rem;
      border: 1px solid #d8dfeb;
      border-radius: 0.4rem;
      font: inherit;
      font-weight: 400;
    }

    input:focus {
      outline: 2px solid #1d4ed8;
      outline-offset: 1px;
    }

    input:disabled {
      opacity: 0.55;
    }
  `,
})
export class Input {
  readonly label = input.required<string>();
  readonly value = input('');
  readonly placeholder = input('');
  readonly disabled = input(false);
}
