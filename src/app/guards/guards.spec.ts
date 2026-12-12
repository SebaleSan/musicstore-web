import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { signIn } from '../../testing/fixtures';
import { adminGuard } from './admin-guard';
import { authGuard } from './auth-guard';
import { customerGuard } from './customer-guard';

describe('route guards', () => {
  function run(guard: CanActivateFn): string | boolean {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });
    const result = TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
    return result instanceof UrlTree ? TestBed.inject(Router).serializeUrl(result) : (result as boolean);
  }

  afterEach(() => sessionStorage.clear());

  describe('authGuard', () => {
    it('should send anonymous visitors to the login page', () => {
      expect(run(authGuard)).toBe('/login');
    });

    it('should let signed in users through', () => {
      signIn();
      expect(run(authGuard)).toBe(true);
    });
  });

  describe('customerGuard', () => {
    it('should send anonymous visitors to the login page', () => {
      expect(run(customerGuard)).toBe('/login');
    });

    it('should let customers through', () => {
      signIn('USER');
      expect(run(customerGuard)).toBe(true);
    });

    it('should send administrators to the home page', () => {
      signIn('ADMIN');
      expect(run(customerGuard)).toBe('/');
    });
  });

  describe('adminGuard', () => {
    it('should send anonymous visitors to the login page', () => {
      expect(run(adminGuard)).toBe('/login');
    });

    it('should let administrators through', () => {
      signIn('ADMIN');
      expect(run(adminGuard)).toBe(true);
    });

    it('should send customers to the home page', () => {
      signIn('USER');
      expect(run(adminGuard)).toBe('/');
    });
  });
});
