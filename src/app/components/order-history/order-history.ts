import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { Order, PaymentMethod } from '../../models/order';
import { AlbumService } from '../../services/album.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-order-history',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './order-history.html',
  styleUrl: './order-history.css',
})
export class OrderHistory {
  protected readonly orders = signal<Order[]>([]);
  protected readonly covers = signal(new Map<number, string>());
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly paymentLabels: Record<PaymentMethod, string> = { CARD: 'Tarjeta', TRANSFER: 'Transferencia' };

  constructor() {
    forkJoin({
      orders: inject(OrderService).findMine(),
      albums: inject(AlbumService).findAll().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ orders, albums }) => {
        this.orders.set(orders);
        this.covers.set(new Map(albums.filter(album => album.coverArt).map(album => [album.idAlbum, album.coverArt!])));
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }
}
