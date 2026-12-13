import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { order } from '../../testing/fixtures';
import { OrderRequest } from '../models/order';
import { OrderService } from './order.service';

describe('OrderService', () => {
  let service: OrderService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(OrderService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should create an order', () => {
    const request: OrderRequest = {
      items: [{ albumId: 3, quantity: 1 }],
      shipping: order().shipping,
      paymentMethod: 'CARD',
    };

    service.create(request).subscribe(created => expect(created).toEqual(order()));

    const call = http.expectOne('/api/orders');
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual(request);
    call.flush(order());
  });

  it('should fetch every order', () => {
    service.findAll().subscribe(orders => expect(orders).toHaveLength(1));

    const call = http.expectOne('/api/orders');
    expect(call.request.method).toBe('GET');
    call.flush([order()]);
  });

  it('should fetch the orders of the current user', () => {
    service.findMine().subscribe(orders => expect(orders).toEqual([order()]));

    http.expectOne('/api/orders/mine').flush([order()]);
  });
});
