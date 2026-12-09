import { Component, inject, input } from '@angular/core';
import { WorkspaceState } from '@workspace/lib-core/state';
import { RuntimeUi, type UiRemoteLoader } from '@workspace/lib-ui-runtime';

/** lib-ui components this app renders; the host preloads them before showing the route. */
export const uiComponents = ['Card', 'Button'] as const;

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
}
