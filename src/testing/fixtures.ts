import { Album } from '../app/models/album';
import { Order } from '../app/models/order';
import { LoginResponse, Profile, Role } from '../app/models/profile';

export const SESSION_KEY = 'music-store-session';

export function album(overrides: Partial<Album> = {}): Album {
  return {
    idAlbum: 1,
    artist: 'Dir en grey',
    title: 'Gauze',
    year: 1999,
    genre: 'Visual Kei',
    price: 34990,
    stock: 5,
    coverArt: '/covers/gauze.jpg',
    ...overrides,
  };
}

export function profile(role: Role = 'USER'): Profile {
  return role === 'ADMIN'
    ? { id: 1, username: 'admin', email: 'admin@musicstore.test', role }
    : { id: 2, username: 'user1', email: 'user1@musicstore.test', role };
}

export function loginResponse(role: Role = 'USER'): LoginResponse {
  return { token: 'token-123', expiresAt: new Date(Date.now() + 3_600_000).toISOString(), user: profile(role) };
}

export function signIn(role: Role = 'USER'): void {
  const response = loginResponse(role);
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({
    profile: response.user,
    token: response.token,
    expiresAt: response.expiresAt,
  }));
}

export function order(overrides: Partial<Order> = {}): Order {
  return {
    id: 1,
    username: 'user1',
    orderDate: '2026-12-11T22:05:00Z',
    total: 77980,
    paymentMethod: 'CARD',
    paymentReference: 'PAY-WM73ZLWT',
    shipping: {
      fullName: 'Ana Pérez',
      phone: '912345678',
      address: 'Av. Siempre Viva 123',
      city: 'Santiago',
      region: 'Metropolitana de Santiago',
    },
    items: [
      { albumId: 3, title: 'Uroboros', artist: 'Dir en grey', unitPrice: 44990, quantity: 1 },
      { albumId: 5, title: 'Nil', artist: 'The Gazette', unitPrice: 32990, quantity: 1 },
    ],
    ...overrides,
  };
}
