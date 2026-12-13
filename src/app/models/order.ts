export type PaymentMethod = 'CARD' | 'TRANSFER';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CARD: 'Tarjeta',
  TRANSFER: 'Transferencia',
};

export interface ShippingInfo {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  region: string;
}

export interface OrderItem {
  albumId: number;
  title: string;
  artist: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: number;
  username: string;
  orderDate: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  shipping: ShippingInfo;
  items: OrderItem[];
}

export interface OrderRequest {
  items: { albumId: number; quantity: number }[];
  shipping: ShippingInfo;
  paymentMethod: PaymentMethod;
}
