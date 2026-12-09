import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { authGuard } from './auth-guard';
import { AuthService } from './auth-service';

@Component({ template: '' })
class ProtectedPage {}

describe('authGuard', () => {
  const signedIn = signal(false);
  const initialize = vi.fn<() => Promise<void>>();
  const signIn = vi.fn<(returnUrl?: string) => Promise<void>>();
  const consumeReturnUrl = vi.fn<() => string | null>();
  const loadComponent = vi.fn(async () => ProtectedPage);

  beforeEach(() => {
    vi.clearAllMocks();
    signedIn.set(false);
    initialize.mockResolvedValue(undefined);
    signIn.mockResolvedValue(undefined);
    consumeReturnUrl.mockReturnValue(null);
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { initialize, signedIn, signIn, consumeReturnUrl } },
        provideRouter([
          {
            path: '',
            canActivate: [authGuard],
            canActivateChild: [authGuard],
            children: [
              { path: '', pathMatch: 'full', component: ProtectedPage },
              { path: 'remote', loadComponent },
            ],
          },
        ]),
      ],
    });
  });

  it('redirects an unauthenticated home visit and cancels navigation', async () => {
    expect(await TestBed.inject(Router).navigateByUrl('/')).toBe(false);
    expect(initialize).toHaveBeenCalled();
    expect(signIn).toHaveBeenCalledTimes(1);
  });

  it('does not load a remote component before authentication', async () => {
    expect(await TestBed.inject(Router).navigateByUrl('/remote')).toBe(false);
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(signIn).toHaveBeenCalledWith('/remote');
    expect(loadComponent).not.toHaveBeenCalled();
  });

  it('allows signed-in navigation between home and remote without login', async () => {
    signedIn.set(true);
    const router = TestBed.inject(Router);
    expect(await router.navigateByUrl('/')).toBe(true);
    expect(await router.navigateByUrl('/remote')).toBe(true);
    expect(loadComponent).toHaveBeenCalledTimes(1);
    expect(signIn).not.toHaveBeenCalled();
  });

  it('waits for redirect processing before deciding whether to sign in', async () => {
    initialize.mockImplementation(async () => {
      signedIn.set(true);
    });
    expect(await TestBed.inject(Router).navigateByUrl('/')).toBe(true);
    expect(signIn).not.toHaveBeenCalled();
  });

  it('sends the user back to the page they asked for before login', async () => {
    signedIn.set(true);
    consumeReturnUrl.mockReturnValueOnce('/remote');
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    expect(router.url).toBe('/remote');
    expect(loadComponent).toHaveBeenCalledTimes(1);
  });
});
