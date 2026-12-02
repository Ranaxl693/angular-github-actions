import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  effect,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
  TemplateRef,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { UI_REMOTE_LOADER, type UiRemoteLoader } from './ui-remote.provider';

@Component({
  selector: 'app-runtime-card',
  imports: [NgComponentOutlet, NgTemplateOutlet],
  template: `
    @if (card(); as component) {
      <ng-container *ngComponentOutlet="component; inputs: cardInputs(); content: cardContent()" />
    } @else {
      <section class="card">
        <h2>{{ title() }}</h2>
        <ng-container *ngTemplateOutlet="body()" />
      </section>
    }
  `,
  styles: `
    .card {
      padding: 1.5rem;
      border: 1px solid #d8dfeb;
      border-radius: 1rem;
    }
    h2 {
      margin-top: 0;
      color: #182b49;
    }
  `,
})
export class RuntimeCard implements OnInit {
  readonly title = input.required<string>();
  readonly body = input.required<TemplateRef<unknown>>();
  readonly loader = input<UiRemoteLoader>();

  private readonly loadComponent = inject(UI_REMOTE_LOADER, { optional: true });
  private readonly views = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly card = signal<Type<unknown> | null>(null);
  protected readonly cardInputs = computed(() => ({ title: this.title() }));
  protected readonly cardContent = signal<Node[][]>([]);

  constructor() {
    effect((onCleanup) => {
      if (!this.card()) return;
      const view = this.views.createEmbeddedView(this.body());
      this.cardContent.set([view.rootNodes as Node[]]);
      onCleanup(() => {
        if (!view.destroyed) view.destroy();
      });
    });
  }

  ngOnInit(): void {
    (this.loader() ?? this.loadComponent)?.('Card').then(
      (card) => {
        if (!this.destroyRef.destroyed) this.card.set(card);
      },
      () => {
        // The local card keeps the app content interactive when the remote is unavailable.
      },
    );
  }
}
