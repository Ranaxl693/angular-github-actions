import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TOKEN_PROVIDER } from '@workspace/lib-core/auth-contracts';
import { firstValueFrom } from 'rxjs';
import { errorLoggerInterceptor } from './error-logger-interceptor';
import { HTTP_ERROR_LOGGER, PROTECTED_RESOURCES } from './http-config';
import { tokenInterceptor } from './token-interceptor';

describe('HTTP interceptors', () => {
  const getAccessToken = vi.fn<(scopes: readonly string[]) => Promise<string>>();
  const log = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    getAccessToken.mockResolvedValue('token-1');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorLoggerInterceptor, tokenInterceptor])),
        provideHttpClientTesting(),
        { provide: TOKEN_PROVIDER, useValue: { getAccessToken } },
        { provide: HTTP_ERROR_LOGGER, useValue: { log } },
        {
          provide: PROTECTED_RESOURCES,
          useValue: [{ url: 'https://api.example.com/v1', scopes: ['api://members/read'] }],
        },
      ],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('adds a bearer token for a protected resource', async () => {
    const response = firstValueFrom(TestBed.inject(HttpClient).get('https://api.example.com/v1/members'));
    await new Promise((resolve) => setTimeout(resolve));
    const request = TestBed.inject(HttpTestingController).expectOne('https://api.example.com/v1/members');
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-1');
    expect(getAccessToken).toHaveBeenCalledWith(['api://members/read']);
    request.flush({});
    await response;
  });

  it('leaves other requests untouched', async () => {
    const response = firstValueFrom(TestBed.inject(HttpClient).get('https://cdn.example.com/x.json'));
    const request = TestBed.inject(HttpTestingController).expectOne('https://cdn.example.com/x.json');
    expect(request.request.headers.has('Authorization')).toBe(false);
    expect(getAccessToken).not.toHaveBeenCalled();
    request.flush({});
    await response;
  });

  it('logs a failed call without its query string and rethrows', async () => {
    const response = firstValueFrom(TestBed.inject(HttpClient).get('https://cdn.example.com/x?id=42'));
    TestBed.inject(HttpTestingController)
      .expectOne('https://cdn.example.com/x?id=42')
      .flush('nope', { status: 500, statusText: 'Server Error' });
    await expect(response).rejects.toBeTruthy();
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: 'https://cdn.example.com/x', status: 500 }),
    );
  });
});
