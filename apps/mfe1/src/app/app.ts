import { Component, inject, input } from '@angular/core';
import clsx from 'clsx';
import { WorkspaceState } from '@workspace/lib-core';
import { RuntimeUi, type UiRemoteLoader } from '@workspace/lib-ui-runtime';

@Component({
  selector: 'app-mfe1',
  imports: [RuntimeUi],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly uiRemoteLoader = input<UiRemoteLoader>();
  protected readonly workspace = inject(WorkspaceState);
  // Nx affected experiment (MFE1 only): verify that unrelated MFE builds are skipped.
  protected readonly products = [
    'Angular Handbook',
    'Nx',
    'Native Federation Workshop',
    'MFE1 build check',
  ];
  // MFE1-only dependency (clsx): a bump should rebuild only mfe1.
  protected readonly listClass = clsx('mfe1-products', {
    'mfe1-products--many': this.products.length > 3,
  });
}
