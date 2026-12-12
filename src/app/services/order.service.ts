import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Order, OrderRequest } from '../models/order';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/orders';

  create(request: OrderRequest): Observable<Order> {
    return this.http.post<Order>(this.url, request);
  }

  findAll(): Observable<Order[]> {
    return this.http.get<Order[]>(this.url);
  }

  findMine(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.url}/mine`);
  }
}
