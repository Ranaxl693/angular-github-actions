import { Component, inject } from '@angular/core';
import { AUTH_SESSION } from '@workspace/lib-core/auth-contracts';
import { WorkspaceState } from '@workspace/lib-core/state';
import { Card } from '@workspace/lib-ui';

@Component({
  selector: 'app-mfe1',
  imports: [Card],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly session = inject(AUTH_SESSION);
  protected readonly workspace = inject(WorkspaceState);
  // Nx affected experiment (MFE1 only): verify that unrelated MFE builds are skipped.
  protected readonly products = ['Angular Handbook', 'Nx', 'Native Federation Workshop', 'mfe-11'];
}
