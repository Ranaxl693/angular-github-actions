import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  Component, DestroyRef, effect, inject, input, signal, TemplateRef, Type, ViewContainerRef,
} from '@angular/core';
import { UI_REMOTE_LOADER, type UiRemoteLoader } from './ui-remote.provider';

@Component({
  selector: 'app-runtime-ui',
  imports: [NgComponentOutlet, NgTemplateOutlet],
  template: `
    @if (component(); as remote) {
      <ng-container *ngComponentOutlet="remote; inputs: inputs(); content: projected()" />
    } @else {
      <ng-container *ngTemplateOutlet="fallback() ?? body()" />
    }
  `,
})
export class RuntimeUi {
  readonly name = input.required<string>();
  readonly inputs = input<Record<string, unknown>>({});
  readonly body = input<TemplateRef<unknown>>();
  readonly fallback = input<TemplateRef<unknown>>();
  readonly loader = input<UiRemoteLoader>();

  private readonly defaultLoader = inject(UI_REMOTE_LOADER, { optional: true });
  private readonly views = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly component = signal<Type<unknown> | null>(null);
  protected readonly projected = signal<Node[][]>([]);

  constructor() {
    effect((onCleanup) => {
      const name = this.name();
      const load = this.loader() ?? this.defaultLoader;
      let active = true;
      onCleanup(() => { active = false; });
      // An already-loaded component renders in this same change detection: no fallback frame.
      const ready = load?.peek(name);
      this.component.set(ready ?? null);
      if (ready || !load) return;
      void Promise.resolve().then(() => load(name)).then(
        (component) => {
          if (active && !this.destroyRef.destroyed) this.component.set(component);
        },
        () => { /* Keep the consumer's fallback available. */ },
      );
    });
    effect((onCleanup) => {
      const body = this.body();
      if (!this.component() || !body) {
        this.projected.set([]);
        return;
      }
      const view = this.views.createEmbeddedView(body);
      this.projected.set([view.rootNodes as Node[]]);
      onCleanup(() => { if (!view.destroyed) view.destroy(); });
    });
  }
}
