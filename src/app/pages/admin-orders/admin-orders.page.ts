import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Order, PAYMENT_METHOD_LABELS } from '../../models/order';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-admin-orders',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './admin-orders.page.html',
  styleUrl: './admin-orders.page.css',
})
export class AdminOrdersPage {
  protected readonly orders = signal<Order[]>([]);
  protected readonly selected = signal<Order | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly paymentLabels = PAYMENT_METHOD_LABELS;

  constructor() {
    inject(OrderService).findAll().subscribe({
      next: orders => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.status === 403
          ? 'No tienes permisos para ver los pedidos'
          : 'No se pudieron cargar los pedidos. Intenta más tarde');
        this.loading.set(false);
      },
    });
  }

  protected units(order: Order): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}
