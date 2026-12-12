import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { album, order } from '../../../testing/fixtures';
import { Album } from '../../models/album';
import { Order } from '../../models/order';
import { AlbumService } from '../../services/album.service';
import { OrderService } from '../../services/order.service';
import { OrderHistory } from './order-history';

describe('OrderHistory', () => {
  async function render(orders: Observable<Order[]>, albums: Observable<Album[]>): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      imports: [OrderHistory],
      providers: [
        provideRouter([]),
        { provide: OrderService, useValue: { findMine: () => orders } },
        { provide: AlbumService, useValue: { findAll: () => albums } },
      ],
    });
    const fixture = TestBed.createComponent(OrderHistory);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('should list the orders with their covers and payment', async () => {
    const element = await render(of([order()]), of([album({ idAlbum: 3, coverArt: '/covers/uroboros.jpg' })]));

    expect(element.textContent).toContain('Pedido N° 1');
    expect(element.textContent).toContain('Tarjeta');
    expect(element.textContent).toContain('PAY-WM73ZLWT');
    expect(element.querySelector('img')?.getAttribute('src')).toBe('/covers/uroboros.jpg');
    expect(element.querySelectorAll('.thumb-empty')).toHaveLength(1);
  });

  it('should still list the orders when the catalog fails', async () => {
    const element = await render(of([order()]), throwError(() => new Error('down')));

    expect(element.textContent).toContain('Pedido N° 1');
    expect(element.querySelector('img')).toBeNull();
  });

  it('should show an error when the orders cannot be loaded', async () => {
    const element = await render(throwError(() => new Error('down')), of([]));

    expect(element.textContent).toContain('No se pudieron cargar tus compras');
  });

  it('should invite to buy when there are no orders', async () => {
    const element = await render(of([]), of([]));

    expect(element.textContent).toContain('Aún no has realizado compras');
  });
});
