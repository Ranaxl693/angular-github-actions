import { Component, input } from '@angular/core';

@Component({
  selector: 'app-ui-button',
  template: `<button type="button" [disabled]="disabled()">{{ label() }}</button>`,
  styles: `
    button {
      cursor: pointer;
      padding: 0.65rem 1rem;
      border: 0;
      border-radius: 0.4rem;
      background: #1d4ed8;
      color: white;
    }

    button:disabled {
      cursor: default;
      opacity: 0.55;
    }
  `,
})
export class Button {
  readonly label = input.required<string>();
  readonly disabled = input(false);
}
