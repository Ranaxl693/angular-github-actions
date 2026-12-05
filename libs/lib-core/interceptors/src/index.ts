export { customHeaderInterceptor } from './lib/custom-header-interceptor';
export { CustomHeaderRegistry, registerCustomHeaders } from './lib/custom-header-registry';
export { errorLoggerInterceptor } from './lib/error-logger-interceptor';
export { tokenInterceptor } from './lib/token-interceptor';
export { provideApiHttp } from './lib/provide-api-http';
export type { ApiHttpOptions } from './lib/provide-api-http';
export { CUSTOM_HEADERS, HTTP_ERROR_LOGGER, PROTECTED_RESOURCES } from './lib/http-config';
export type {
  CustomHeaderRule,
  HeaderValue,
  HttpErrorLogger,
  HttpErrorReport,
  ProtectedResource,
} from './lib/http-config';
