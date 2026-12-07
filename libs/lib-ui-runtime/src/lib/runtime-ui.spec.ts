import { Component, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RuntimeUi } from './runtime-ui';
import { PRELOAD_TIMEOUT_MS, provideUiFirstPaint, type UiRemoteLoader } from './ui-remote.provider';

@Component({ selector: 'app-test-card', template: 'remote card' })
class Card {}

function fakeLoader(ready?: Type<unknown>) {
  let resolve!: (component: Type<unknown>) => void;
  const pending = new Promise<Type<unknown>>((done) => (resolve = done));
  const loader = Object.assign(vi.fn(() => pending), { peek: vi.fn(() => ready) });
  return { loader: loader as UiRemoteLoader, resolve };
}

function render(loader: UiRemoteLoader) {
  TestBed.configureTestingModule({ providers: [provideUiFirstPaint()] });
  const fixture = TestBed.createComponent(RuntimeUi);
  fixture.componentRef.setInput('name', 'Card');
  fixture.componentRef.setInput('loader', loader);
  return fixture;
}

describe('RuntimeUi first paint', () => {
  const root = document.documentElement;

  afterEach(() => {
    TestBed.resetTestingModule();
    root.style.removeProperty('visibility');
    vi.useRealTimers();
  });

  it('keeps the page hidden until the remote component renders', async () => {
    const { loader, resolve } = fakeLoader();
    const fixture = render(loader);
    let stable = false;
    void fixture.whenStable().then(() => (stable = true));
    await new Promise((done) => setTimeout(done));
    expect(stable).toBe(false);
    expect(root.style.visibility).toBe('hidden');

    resolve(Card);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('remote card');
    // Within 1s, so before the 1.5s fallback timeout: revealed because the screen became stable.
    await vi.waitFor(() => expect(root.style.visibility).toBe(''));
  });

  it('renders an already-loaded component without waiting', async () => {
    const { loader } = fakeLoader(Card);
    const fixture = render(loader);
    await fixture.whenStable();
    expect(loader).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('remote card');
    // Within 1s, so before the 1.5s fallback timeout: revealed because the screen became stable.
    await vi.waitFor(() => expect(root.style.visibility).toBe(''));
  });

  it('shows the page with the fallback when lib-ui does not answer in time', async () => {
    vi.useFakeTimers();
    const { loader } = fakeLoader();
    const fixture = render(loader);
    fixture.detectChanges();
    expect(root.style.visibility).toBe('hidden');
    await vi.advanceTimersByTimeAsync(PRELOAD_TIMEOUT_MS);
    expect(root.style.visibility).toBe('');
  });
});
