import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { signIn } from '../../testing/fixtures';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  function setup(): void {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  }

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('should not touch requests outside the api', () => {
    signIn();
    setup();

    client.get('/covers/gauze.jpg').subscribe();

    expect(http.expectOne('/covers/gauze.jpg').request.headers.has('Authorization')).toBe(false);
  });

  it('should add the bearer token to api requests', () => {
    signIn();
    setup();

    client.get('/api/orders/mine').subscribe();

    expect(http.expectOne('/api/orders/mine').request.headers.get('Authorization')).toBe('Bearer token-123');
  });

  it('should keep an authorization header that was already set', () => {
    signIn();
    setup();

    client.get('/api/albums', { headers: { Authorization: 'Bearer other' } }).subscribe();

    expect(http.expectOne('/api/albums').request.headers.get('Authorization')).toBe('Bearer other');
  });

  it('should not add a header when signed out', () => {
    setup();

    client.get('/api/albums').subscribe();

    expect(http.expectOne('/api/albums').request.headers.has('Authorization')).toBe(false);
  });

  it('should sign out and go to login when the token is rejected', () => {
    signIn();
    setup();
    let error: HttpErrorResponse | undefined;

    client.get('/api/orders/mine').subscribe({ error: err => (error = err) });
    http.expectOne('/api/orders/mine').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(error?.status).toBe(401);
    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('should not redirect on a 401 without a session', () => {
    setup();

    client.post('/api/auth/login', {}).subscribe({ error: () => undefined });
    http.expectOne('/api/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(navigate).not.toHaveBeenCalled();
  });

  it('should keep the session on other errors', () => {
    signIn();
    setup();

    client.get('/api/albums').subscribe({ error: () => undefined });
    http.expectOne('/api/albums').flush(null, { status: 500, statusText: 'Server Error' });

    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });
});
