import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SESSION_KEY, loginResponse, profile, signIn } from '../../testing/fixtures';
import { Profile } from '../models/profile';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let http: HttpTestingController | undefined;

  function setup(): AuthService {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  afterEach(() => {
    http?.verify();
    http = undefined;
    sessionStorage.clear();
  });

  it('should start signed out when no session is stored', () => {
    const service = setup();

    expect(service.isLoggedIn()).toBe(false);
    expect(service.profile()).toBeNull();
    expect(service.authorization()).toBeNull();
  });

  it('should store the session after a successful login', () => {
    const service = setup();
    let result: Profile | undefined;

    service.login('user1', 'User1_1234').subscribe(user => (result = user));
    const request = http!.expectOne('/api/auth/login');
    request.flush(loginResponse());

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'user1', password: 'User1_1234' });
    expect(result).toEqual(profile());
    expect(service.isLoggedIn()).toBe(true);
    expect(service.isAdmin()).toBe(false);
    expect(service.authorization()).toBe('Bearer token-123');
    expect(JSON.parse(sessionStorage.getItem(SESSION_KEY)!).token).toBe('token-123');
  });

  it('should restore a valid session from storage', () => {
    signIn('ADMIN');

    const service = setup();

    expect(service.isLoggedIn()).toBe(true);
    expect(service.isAdmin()).toBe(true);
  });

  it('should not restore an expired session', () => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      profile: profile(),
      token: 'old',
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    }));

    const service = setup();

    expect(service.isLoggedIn()).toBe(false);
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('should not restore a corrupt session', () => {
    sessionStorage.setItem(SESSION_KEY, '{not json');

    expect(setup().isLoggedIn()).toBe(false);
  });

  it('should update the profile of the current session', () => {
    signIn();
    const service = setup();

    service.updateSession({ ...profile(), email: 'new@musicstore.test' });

    expect(service.profile()?.email).toBe('new@musicstore.test');
    expect(JSON.parse(sessionStorage.getItem(SESSION_KEY)!).profile.email).toBe('new@musicstore.test');
  });

  it('should not create a session when updating while signed out', () => {
    const service = setup();

    service.updateSession(profile());

    expect(service.isLoggedIn()).toBe(false);
  });

  it('should clear the session on logout', () => {
    signIn();
    const service = setup();

    service.logout();

    expect(service.isLoggedIn()).toBe(false);
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });
});
