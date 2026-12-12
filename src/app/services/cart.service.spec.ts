import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { album, signIn } from '../../testing/fixtures';
import { CartService } from './cart.service';

const CART_KEY = 'music-store-cart-user1';

describe('CartService', () => {
  function setup(): CartService {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    return TestBed.inject(CartService);
  }

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  describe('signed in', () => {
    let cart: CartService;

    beforeEach(() => {
      signIn();
      cart = setup();
    });

    it('should add a new album and store the cart for the user', () => {
      expect(cart.add(album())).toBe(true);

      expect(cart.count()).toBe(1);
      expect(cart.total()).toBe(34990);
      expect(JSON.parse(localStorage.getItem(CART_KEY)!)).toHaveLength(1);
    });

    it('should increase the quantity of an album already in the cart', () => {
      cart.add(album());
      cart.add(album());

      expect(cart.items()).toHaveLength(1);
      expect(cart.count()).toBe(2);
    });

    it('should not add more units than the available stock', () => {
      const lastUnit = album({ stock: 1 });
      cart.add(lastUnit);

      expect(cart.add(lastUnit)).toBe(false);
      expect(cart.count()).toBe(1);
    });

    it('should keep the quantity between one and the stock', () => {
      cart.add(album({ stock: 3 }));
      cart.add(album({ idAlbum: 2, title: 'Nil' }));

      cart.setQuantity(1, 10);
      expect(cart.items()[0].quantity).toBe(3);

      cart.setQuantity(1, 0);
      expect(cart.items()[0].quantity).toBe(1);
      expect(cart.items()[1].quantity).toBe(1);
    });

    it('should remove one album', () => {
      cart.add(album());
      cart.add(album({ idAlbum: 2 }));

      cart.remove(1);

      expect(cart.items().map(item => item.album.idAlbum)).toEqual([2]);
    });

    it('should empty the cart', () => {
      cart.add(album());

      cart.clear();

      expect(cart.count()).toBe(0);
      expect(localStorage.getItem(CART_KEY)).toBe('[]');
    });
  });

  it('should restore the stored cart of the user', () => {
    signIn();
    localStorage.setItem(CART_KEY, JSON.stringify([{ album: album(), quantity: 2 }]));

    expect(setup().count()).toBe(2);
  });

  it('should start empty when the stored cart is corrupt', () => {
    signIn();
    localStorage.setItem(CART_KEY, '{oops');

    expect(setup().items()).toEqual([]);
  });

  it('should not store anything while signed out', () => {
    const cart = setup();

    cart.add(album());

    expect(cart.count()).toBe(1);
    expect(localStorage.length).toBe(0);
  });
});
