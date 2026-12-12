import { Component, inject, input, signal } from '@angular/core';
import { WorkspaceState } from '@workspace/lib-core/state';
import { RuntimeUi, type UiRemoteLoader } from '@workspace/lib-ui-runtime';

/** lib-ui components this app renders; the host preloads them before showing the route. */
export const uiComponents = ['Card', 'Button', 'Input'] as const;

@Component({
  selector: 'app-mfe2',
  imports: [RuntimeUi],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly uiRemoteLoader = input<UiRemoteLoader>();
  protected readonly workspace = inject(WorkspaceState);
  protected readonly title = 'MFE2-You can edit this title in apps/mfe2/src/app/app.ts --- YoYo';
  protected readonly note = signal('');

  /** The lib-ui Input (or its fallback) emits native `input` events that bubble to this host. */
  protected updateNote(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.note.set(event.target.value);
  }
}
