import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Order, PAYMENT_METHOD_LABELS, PaymentMethod } from '../../models/order';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

type Field = 'fullName' | 'phone' | 'address' | 'city' | 'region' | 'paymentMethod';

const MESSAGES: Record<Field, Record<string, string>> = {
  fullName: {
    required: 'El nombre es obligatorio',
    minlength: 'El nombre debe tener al menos 3 caracteres',
  },
  phone: {
    required: 'El teléfono es obligatorio',
    pattern: 'Debe tener 9 dígitos y comenzar con 9',
  },
  address: {
    required: 'La dirección es obligatoria',
    minlength: 'La dirección debe tener al menos 5 caracteres',
  },
  city: {
    required: 'La comuna es obligatoria',
    minlength: 'La comuna debe tener al menos 3 caracteres',
  },
  region: {
    required: 'Selecciona una región',
  },
  paymentMethod: {
    required: 'Selecciona un método de pago',
  },
};

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.page.html',
  styleUrl: './checkout.page.css',
})
export class CheckoutPage {
  private readonly orderService = inject(OrderService);
  protected readonly cart = inject(CartService);

  protected readonly regions = [
    'Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso',
    'Metropolitana de Santiago', "Libertador General Bernardo O'Higgins", 'Maule', 'Ñuble', 'Biobío',
    'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén del General Carlos Ibáñez del Campo',
    'Magallanes y de la Antártica Chilena',
  ];

  protected readonly paymentMethods = (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[])
    .map(value => ({ value, label: PAYMENT_METHOD_LABELS[value] }));

  protected readonly form = inject(NonNullableFormBuilder).group({
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(/^9\d{8}$/)]],
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(150)]],
    city: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60)]],
    region: ['', Validators.required],
    paymentMethod: ['' as PaymentMethod | '', Validators.required],
  });
  protected readonly placed = signal<Order | null>(null);
  protected readonly sending = signal(false);
  protected readonly failure = signal<{ text: string; fields?: string[] } | null>(null);

  protected error(field: Field): string | null {
    const control = this.form.controls[field];
    if (!control.touched || !control.errors) {
      return null;
    }
    const key = Object.keys(control.errors)[0];
    return MESSAGES[field][key] ?? 'Valor inválido';
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.sending.set(true);
    this.failure.set(null);
    this.orderService.create({
      items: this.cart.items().map(item => ({ albumId: item.album.idAlbum, quantity: item.quantity })),
      shipping: {
        fullName: value.fullName.trim(),
        phone: value.phone,
        address: value.address.trim(),
        city: value.city.trim(),
        region: value.region,
      },
      paymentMethod: value.paymentMethod as PaymentMethod,
    }).subscribe({
      next: order => {
        this.sending.set(false);
        this.cart.clear();
        this.placed.set(order);
      },
      error: (err: HttpErrorResponse) => {
        this.sending.set(false);
        this.failure.set(this.describe(err));
      },
    });
  }

  private describe(err: HttpErrorResponse): { text: string; fields?: string[] } {
    switch (err.status) {
      case 400:
        return { text: err.error?.message ?? 'Revisa los datos ingresados', fields: Object.values(err.error?.fields ?? {}) };
      case 401:
        return { text: 'Tu sesión no es válida. Vuelve a iniciar sesión' };
      case 403:
        return { text: 'Tu cuenta no puede realizar compras' };
      case 404:
        return { text: 'Uno de los álbumes ya no está disponible. Revisa tu carrito' };
      case 409:
        return { text: err.error?.message ?? 'No hay stock suficiente. Revisa tu carrito' };
      default:
        return { text: 'No se pudo conectar con el servidor. Intenta más tarde' };
    }
  }
}
