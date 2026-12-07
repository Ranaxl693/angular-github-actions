import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { AUTH_SESSION } from '@workspace/lib-core/auth-contracts';
import { WorkspaceState } from '@workspace/lib-core/state';
import { App } from './app';

describe('mfe1', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AUTH_SESSION,
          useValue: { user: signal(null), signedIn: signal(false) },
        },
      ],
    });
  });
  it('adds to the shared selection', async () => {
    const fixture = TestBed.createComponent(App);
    const state = TestBed.inject(WorkspaceState);
    state.clear();
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();
    await fixture.whenStable();
    expect(state.selectedCount()).toBe(1);
  });
});

describe('mfe1 standalone (no shell auth)', () => {
  it('boots with a signed-out session instead of a NullInjectorError', async () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(TestBed.inject(AUTH_SESSION).signedIn()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Welcome');
  });
});
