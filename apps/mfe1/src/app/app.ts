import { Component, inject, input } from '@angular/core';
import { WorkspaceState } from '@workspace/lib-core';
import { RuntimeButton, RuntimeCard, type UiRemoteLoader } from '@workspace/ui-runtime';

@Component({
  selector: 'app-mfe1',
  imports: [RuntimeButton, RuntimeCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly uiRemoteLoader = input<UiRemoteLoader>();
  protected readonly workspace = inject(WorkspaceState);
  // Nx affected experiment (MFE1 only): verify that unrelated MFE builds are skipped.
  protected readonly products = ['Angular Handbook', 'Nx', 'Native Federation Workshop', 'MFE1 build check'];
}
