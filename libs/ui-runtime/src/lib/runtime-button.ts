import { NgComponentOutlet } from '@angular/common';
import { Component, computed, DestroyRef, inject, input, OnInit, output, signal, Type } from '@angular/core';
import { UI_REMOTE_LOADER, type UiRemoteLoader } from './ui-remote.provider';

@Component({
  selector: 'app-runtime-button',
  imports: [NgComponentOutlet],
  host: { '(click)': 'onClick($event)' },
  template: `
    @if (button(); as component) {
      <ng-container *ngComponentOutlet="component; inputs: buttonInputs()" />
    } @else {
      <button type="button" [disabled]="disabled()">{{ label() }}</button>
    }
  `,
})
export class RuntimeButton implements OnInit {
  readonly label = input.required<string>();
  readonly disabled = input(false);
  readonly loader = input<UiRemoteLoader>();
  readonly pressed = output<void>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly loadComponent = inject(UI_REMOTE_LOADER, { optional: true });
  protected readonly button = signal<Type<unknown> | null>(null);
  protected readonly buttonInputs = computed(() => ({
    label: this.label(),
    disabled: this.disabled(),
  }));

  ngOnInit(): void {
    (this.loader() ?? this.loadComponent)?.('Button').then(
      (button) => {
        if (!this.destroyRef.destroyed) this.button.set(button);
      },
      () => {
        // The native fallback keeps the action available if the remote fails.
      },
    );
  }

  protected onClick(event: MouseEvent): void {
    if (event.target instanceof Element && event.target.closest('button') && !this.disabled()) {
      this.pressed.emit();
    }
  }
}
