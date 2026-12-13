import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { order } from '../../../testing/fixtures';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';
import { AdminOrdersPage } from './admin-orders.page';

describe('AdminOrdersPage', () => {
  let fixture: ComponentFixture<AdminOrdersPage>;
  let page: any;
  const orders = [order({ id: 2, username: 'user2', paymentMethod: 'TRANSFER' }), order()];

  async function render(source: Observable<Order[]>): Promise<HTMLElement> {
    TestBed.configureTestingModule({ imports: [AdminOrdersPage], providers: [{ provide: OrderService, useValue: { findAll: () => source } }] });
    fixture = TestBed.createComponent(AdminOrdersPage);
    page = fixture.componentInstance;
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('should list every order with its customer and payment', async () => {
    const element = await render(of(orders));

    expect(element.textContent).toContain('Pedidos (2)');
    expect(element.textContent).toContain('user2');
    expect(element.textContent).toContain('Transferencia');
    expect(element.textContent).toContain('Selecciona un pedido para ver su detalle');
  });

  it('should count the units of an order', async () => {
    await render(of(orders));

    expect(page.units(order({ items: [{ ...order().items[0], quantity: 3 }, order().items[1]] }))).toBe(4);
  });

  it('should show and close the detail of the selected order', async () => {
    const element = await render(of(orders));

    element.querySelectorAll<HTMLButtonElement>('tbody button')[1].click();
    await fixture.whenStable();

    expect(page.selected().id).toBe(1);
    expect(element.textContent).toContain('Pedido N° 1');
    expect(element.textContent).toContain('Ana Pérez');
    expect(element.textContent).toContain('Referencia PAY-WM73ZLWT');
    expect(element.querySelector('tbody tr.table-active')).not.toBeNull();

    element.querySelector<HTMLButtonElement>('.btn-close')!.click();
    await fixture.whenStable();

    expect(page.selected()).toBeNull();
  });

  it('should say when there are no orders yet', async () => {
    const element = await render(of([]));

    expect(element.textContent).toContain('Aún no se han realizado pedidos');
  });

  it('should explain a forbidden response', async () => {
    await render(throwError(() => new HttpErrorResponse({ status: 403 })));

    expect(page.error()).toBe('No tienes permisos para ver los pedidos');
  });

  it('should explain any other failure', async () => {
    const element = await render(throwError(() => new HttpErrorResponse({ status: 502 })));

    expect(element.textContent).toContain('No se pudieron cargar los pedidos');
    expect(page.loading()).toBe(false);
  });
});
