import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { album, signIn } from '../../../testing/fixtures';
import { CartService } from '../../services/cart.service';
import { CartPage } from './cart.page';

describe('CartPage', () => {
  let fixture: ComponentFixture<CartPage>;
  let cart: CartService;

  beforeEach(async () => {
    signIn();
    TestBed.configureTestingModule({ imports: [CartPage], providers: [provideHttpClient(), provideRouter([])] });
    cart = TestBed.inject(CartService);
    cart.add(album({ stock: 3 }));
    fixture = TestBed.createComponent(CartPage);
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
  });

  function button(label: string): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')]
      .find((item: HTMLButtonElement) => item.textContent?.trim() === label || item.getAttribute('aria-label') === label);
  }

  it('should list the items and the total', () => {
    expect(fixture.nativeElement.textContent).toContain('Gauze');
    expect(fixture.nativeElement.textContent).toMatch(/34[.,]990/);
  });

  it('should change the quantity with the buttons', async () => {
    button('Agregar una unidad').click();
    expect(cart.count()).toBe(2);
    await fixture.whenStable();

    button('Quitar una unidad').click();
    expect(cart.count()).toBe(1);
  });

  it('should remove an item', async () => {
    button('Quitar').click();
    await fixture.whenStable();

    expect(cart.count()).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Tu carrito está vacío');
  });

  it('should empty the cart only after confirming', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);

    button('Vaciar carrito').click();
    expect(cart.count()).toBe(1);

    button('Vaciar carrito').click();
    expect(cart.count()).toBe(0);
    expect(confirm).toHaveBeenCalledTimes(2);
  });
});
