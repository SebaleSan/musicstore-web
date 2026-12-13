import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { profile, signIn } from '../../testing/fixtures';
import { AccountService } from './account.service';
import { AuthService } from './auth.service';

describe('AccountService', () => {
  let service: AccountService;
  let http: HttpTestingController;

  beforeEach(() => {
    signIn();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AccountService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('should register a new account', () => {
    const request = { username: 'nuevo', email: 'nuevo@musicstore.test', password: 'Clave_123' };

    service.register(request).subscribe();

    const call = http.expectOne('/api/auth/register');
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual(request);
    call.flush(profile());
  });

  it('should update the profile and refresh the session', () => {
    const updated = { ...profile(), email: 'otro@musicstore.test' };

    service.updateProfile({ email: updated.email }).subscribe();

    const call = http.expectOne('/api/auth/profile');
    expect(call.request.method).toBe('PUT');
    call.flush(updated);
    expect(TestBed.inject(AuthService).profile()?.email).toBe('otro@musicstore.test');
  });
});
