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
  paymentReference: string;
  shipping: ShippingInfo;
  items: OrderItem[];
}

export interface OrderRequest {
  items: { albumId: number; quantity: number }[];
  shipping: ShippingInfo;
}
