import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { album, order, signIn } from '../../../testing/fixtures';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { CheckoutPage } from './checkout.page';

describe('CheckoutPage', () => {
  let fixture: ComponentFixture<CheckoutPage>;
  let page: any;
  let cart: CartService;
  let create: ReturnType<typeof vi.fn>;
  const shipping = {
    fullName: '  Ana Pérez ',
    phone: '912345678',
    address: ' Av. Siempre Viva 123 ',
    city: ' Santiago ',
    region: 'Metropolitana de Santiago',
  };

  beforeEach(async () => {
    signIn();
    create = vi.fn();
    TestBed.configureTestingModule({
      imports: [CheckoutPage],
      providers: [provideHttpClient(), provideRouter([]), { provide: OrderService, useValue: { create } }],
    });
    cart = TestBed.inject(CartService);
    cart.add(album({ idAlbum: 3, title: 'Uroboros' }));
    cart.add(album({ idAlbum: 3, title: 'Uroboros' }));
    fixture = TestBed.createComponent(CheckoutPage);
    page = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should offer card and transfer as payment methods', () => {
    expect(page.paymentMethods).toEqual([
      { value: 'CARD', label: 'Tarjeta' },
      { value: 'TRANSFER', label: 'Transferencia' },
    ]);
    expect(page.regions).toHaveLength(16);
  });

  it('should show field errors only after the fields are touched', () => {
    expect(page.error('fullName')).toBeNull();

    page.submit();

    expect(page.error('fullName')).toBe('El nombre es obligatorio');
    expect(page.error('phone')).toBe('El teléfono es obligatorio');
    expect(page.error('paymentMethod')).toBe('Selecciona un método de pago');
    expect(create).not.toHaveBeenCalled();
  });

  it('should explain invalid values', () => {
    page.form.patchValue({ fullName: 'An', phone: '812345678', address: 'Av', city: 'Li' });
    page.form.markAllAsTouched();

    expect(page.error('fullName')).toBe('El nombre debe tener al menos 3 caracteres');
    expect(page.error('phone')).toBe('Debe tener 9 dígitos y comenzar con 9');
    expect(page.error('address')).toBe('La dirección debe tener al menos 5 caracteres');
    expect(page.error('city')).toBe('La comuna debe tener al menos 3 caracteres');
    expect(page.error('region')).toBe('Selecciona una región');
  });

  it('should use a generic message for unexpected validation errors', () => {
    page.form.controls.fullName.setValue('x'.repeat(101));
    page.form.controls.fullName.markAsTouched();

    expect(page.error('fullName')).toBe('Valor inválido');
  });

  it('should place the order with trimmed shipping data and empty the cart', async () => {
    create.mockReturnValue(of(order({ id: 7, paymentReference: 'PAY-ABCD2345' })));
    page.form.setValue({ ...shipping, paymentMethod: 'TRANSFER' });

    page.submit();
    await fixture.whenStable();

    expect(create).toHaveBeenCalledWith({
      items: [{ albumId: 3, quantity: 2 }],
      shipping: {
        fullName: 'Ana Pérez',
        phone: '912345678',
        address: 'Av. Siempre Viva 123',
        city: 'Santiago',
        region: 'Metropolitana de Santiago',
      },
      paymentMethod: 'TRANSFER',
    });
    expect(cart.count()).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Pedido N° 7');
    expect(fixture.nativeElement.textContent).toContain('PAY-ABCD2345');
  });

  it.each([
    [409, { message: 'Stock insuficiente para Uroboros: quedan 1' }, 'Stock insuficiente para Uroboros: quedan 1'],
    [409, null, 'No hay stock suficiente. Revisa tu carrito'],
    [404, null, 'Uno de los álbumes ya no está disponible. Revisa tu carrito'],
    [401, null, 'Tu sesión no es válida. Vuelve a iniciar sesión'],
    [403, null, 'Tu cuenta no puede realizar compras'],
    [503, null, 'No se pudo conectar con el servidor. Intenta más tarde'],
  ])('should keep the cart and explain a %i response', async (status, error, text) => {
    create.mockReturnValue(throwError(() => new HttpErrorResponse({ status, error })));
    page.form.setValue({ ...shipping, paymentMethod: 'CARD' });

    page.submit();
    await fixture.whenStable();

    expect(page.failure().text).toBe(text);
    expect(page.sending()).toBe(false);
    expect(cart.count()).toBe(2);
    expect(fixture.nativeElement.querySelector('.alert-danger')?.textContent).toContain(text);
  });

  it('should list the field errors returned by the server', async () => {
    create.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 400,
      error: { message: 'Solicitud inválida', fields: { 'shipping.region': 'La región no es válida' } },
    })));
    page.form.setValue({ ...shipping, paymentMethod: 'CARD' });

    page.submit();
    await fixture.whenStable();

    expect(page.failure()).toEqual({ text: 'Solicitud inválida', fields: ['La región no es válida'] });
    expect(fixture.nativeElement.textContent).toContain('La región no es válida');
  });

  it('should use a default message for a bad request without details', () => {
    create.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));
    page.form.setValue({ ...shipping, paymentMethod: 'CARD' });

    page.submit();

    expect(page.failure()).toEqual({ text: 'Revisa los datos ingresados', fields: [] });
  });
});
