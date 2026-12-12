import { TestBed } from '@angular/core/testing';
import { WorkspaceState } from '@workspace/lib-core/state';
import { App } from './app';

describe('mfe2', () => {
  it('clears the shared selection', async () => {
    const fixture = TestBed.createComponent(App);
    const state = TestBed.inject(WorkspaceState);
    state.addItem();
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();
    await fixture.whenStable();
    expect(state.selectedCount()).toBe(0);
  });

  it('shows the note typed into the input', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const field = host.querySelector('input')!;
    field.value = 'Ship on Friday';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(host.querySelector('[data-testid="selection-note"]')?.textContent).toBe('Ship on Friday');
  });
});
