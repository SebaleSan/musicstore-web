import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signIn } from '../../../testing/fixtures';
import { Footer } from './footer';

describe('Footer', () => {
  async function render(): Promise<string> {
    TestBed.configureTestingModule({ imports: [Footer], providers: [provideHttpClient(), provideRouter([])] });
    const fixture = TestBed.createComponent(Footer);
    await fixture.whenStable();
    return fixture.nativeElement.textContent;
  }

  afterEach(() => sessionStorage.clear());

  it('should show the account links for visitors and the current year', async () => {
    const text = await render();

    expect(text).toContain('Crear cuenta');
    expect(text).toContain('Recuperar contraseña');
    expect(text).toContain(`© ${new Date().getFullYear()} Music Store`);
  });

  it('should show the cart and purchases to customers', async () => {
    signIn('USER');

    const text = await render();

    expect(text).toContain('Mis compras');
    expect(text).not.toContain('Crear cuenta');
  });

  it('should show only the profile to administrators', async () => {
    signIn('ADMIN');

    const text = await render();

    expect(text).toContain('Mi perfil');
    expect(text).not.toContain('Mis compras');
  });
});
