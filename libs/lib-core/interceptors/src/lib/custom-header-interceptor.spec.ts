import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { Component } from '@angular/core';
import { customHeaderInterceptor } from './custom-header-interceptor';
import { CustomHeaderRegistry, registerCustomHeaders } from './custom-header-registry';
import { CUSTOM_HEADERS } from './http-config';

@Component({ template: '' })
class RemotePage {
  constructor() {
    registerCustomHeaders([{ url: 'https://api.example.com/v1', headers: { 'X-Source': 'mfe1' } }]);
  }
}

describe('customHeaderInterceptor', () => {
  let counter = 0;

  beforeEach(() => {
    counter = 0;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([customHeaderInterceptor])),
        provideHttpClientTesting(),
        {
          provide: CUSTOM_HEADERS,
          useValue: [
            { headers: { 'X-App-Name': 'portal', 'X-Correlation-Id': () => `id-${++counter}` } },
            { url: 'https://api.example.com/v1', headers: { 'Ocp-Apim-Subscription-Key': 'key-1' } },
          ],
        },
      ],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  async function send(url: string, headers?: HttpHeaders) {
    const response = firstValueFrom(TestBed.inject(HttpClient).get(url, { headers }));
    const request = TestBed.inject(HttpTestingController).expectOne(url);
    request.flush({});
    await response;
    return request.request.headers;
  }

  it('adds global headers to every request and evaluates functions per request', async () => {
    const first = await send('https://cdn.example.com/a.json');
    const second = await send('https://cdn.example.com/b.json');
    expect(first.get('X-App-Name')).toBe('portal');
    expect(first.get('X-Correlation-Id')).toBe('id-1');
    expect(second.get('X-Correlation-Id')).toBe('id-2');
    expect(first.has('Ocp-Apim-Subscription-Key')).toBe(false);
  });

  it('adds URL-scoped headers only to matching requests', async () => {
    const headers = await send('https://api.example.com/v1/members');
    expect(headers.get('Ocp-Apim-Subscription-Key')).toBe('key-1');
    expect(headers.get('X-App-Name')).toBe('portal');
  });

  it('never overwrites a header the caller set', async () => {
    const headers = await send('https://cdn.example.com/a.json', new HttpHeaders({ 'X-App-Name': 'mine' }));
    expect(headers.get('X-App-Name')).toBe('mine');
  });

  it('applies headers an MFE registers only while its component lives', async () => {
    const fixture = TestBed.createComponent(RemotePage);
    expect((await send('https://api.example.com/v1/products')).get('X-Source')).toBe('mfe1');
    expect((await send('https://cdn.example.com/a.json')).has('X-Source')).toBe(false);
    fixture.destroy();
    expect((await send('https://api.example.com/v1/products')).has('X-Source')).toBe(false);
  });

  it('lets an MFE rule win over the shell config for the same header', async () => {
    TestBed.inject(CustomHeaderRegistry).register([{ headers: { 'X-App-Name': 'mfe2' } }]);
    expect((await send('https://cdn.example.com/a.json')).get('X-App-Name')).toBe('mfe2');
  });
});
