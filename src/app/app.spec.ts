import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Route, provideRouter } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { routes } from './app.routes';

describe('App', () => {
  it('should render the navbar, the router outlet and the footer', async () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideHttpClient(), provideRouter([])] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('app-navbar')).not.toBeNull();
    expect(element.querySelector('router-outlet')).not.toBeNull();
    expect(element.querySelector('app-footer')).not.toBeNull();
  });

  it('should provide router, http client and locale', () => {
    expect(appConfig.providers.length).toBeGreaterThanOrEqual(4);
  });

  it('should lazy load a page component for every route', async () => {
    const lazy = routes.filter((route): route is Route & { loadComponent: () => Promise<unknown> } => !!route.loadComponent);

    const components = await Promise.all(lazy.map(route => route.loadComponent()));

    expect(lazy).toHaveLength(11);
    components.forEach(component => expect(component).toBeTypeOf('function'));
  });

  it('should protect private pages with guards', () => {
    const guarded = routes.filter(route => route.canActivate?.length).map(route => route.path);

    expect(guarded).toEqual(['profile', 'cart', 'checkout', 'admin/albums', 'admin/orders']);
  });
});
