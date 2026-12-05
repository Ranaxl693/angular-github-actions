import { Component, inject } from '@angular/core';
import { WorkspaceState } from '@workspace/lib-core/state';
import { Card } from '@workspace/lib-ui';

@Component({
  selector: 'app-mfe2',
  imports: [Card],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly workspace = inject(WorkspaceState);
  protected readonly title = 'MFE2-You can edit this title in apps/mfe2/src/app/app.ts';
}
