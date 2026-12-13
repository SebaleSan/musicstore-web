import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { album, signIn } from '../../../testing/fixtures';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let fixture: ComponentFixture<Navbar>;

  async function render(): Promise<HTMLElement> {
    TestBed.configureTestingModule({ imports: [Navbar], providers: [provideHttpClient(), provideRouter([])] });
    fixture = TestBed.createComponent(Navbar);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should offer login and registration to visitors', async () => {
    const element = await render();

    expect(element.textContent).toContain('Iniciar sesión');
    expect(element.textContent).toContain('Registrarse');
    expect(element.textContent).not.toContain('Cerrar sesión');
  });

  it('should show the cart with its item count to customers', async () => {
    signIn('USER');
    const element = await render();

    TestBed.inject(CartService).add(album());
    await fixture.whenStable();

    expect(element.querySelector('.badge')?.textContent?.trim()).toBe('1');
    expect(element.textContent).not.toContain('Gestión de pedidos');
  });

  it('should show the management links to administrators', async () => {
    signIn('ADMIN');
    const element = await render();

    expect(element.textContent).toContain('Gestión de catálogo');
    expect(element.textContent).toContain('Gestión de pedidos');
    expect(element.textContent).not.toContain('Carrito');
  });

  it('should open and close the mobile menu', async () => {
    const element = await render();
    const toggler = element.querySelector<HTMLButtonElement>('.navbar-toggler')!;
    const menu = element.querySelector('#mainNav')!;

    toggler.click();
    await fixture.whenStable();
    expect(menu.classList).toContain('show');

    element.querySelector<HTMLAnchorElement>('.navbar-brand')!.click();
    await fixture.whenStable();
    expect(menu.classList).not.toContain('show');
  });

  it('should sign out and go home', async () => {
    signIn('USER');
    const element = await render();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    [...element.querySelectorAll('button')].find(button => button.textContent?.includes('Cerrar sesión'))!.click();

    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/');
  });
});
