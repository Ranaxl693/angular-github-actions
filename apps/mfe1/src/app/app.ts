import { Component, inject, input } from '@angular/core';
import { AUTH_SESSION } from '@workspace/lib-core/auth-contracts';
import { WorkspaceState } from '@workspace/lib-core/state';
import { RuntimeUi, type UiRemoteLoader } from '@workspace/lib-ui-runtime';

/** lib-ui components this app renders; the host preloads them before showing the route. */
export const uiComponents = ['Card', 'Button'] as const;

@Component({
  selector: 'app-mfe1',
  imports: [RuntimeUi],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly uiRemoteLoader = input<UiRemoteLoader>();
  protected readonly session = inject(AUTH_SESSION);
  protected readonly workspace = inject(WorkspaceState);
  // Nx affected experiment (MFE1 only): verify that unrelated MFE builds are skipped.
  protected readonly products = ['Angular Handbook', 'Nx', 'Native Federation Workshop', 'MFE1 build check'];
}
