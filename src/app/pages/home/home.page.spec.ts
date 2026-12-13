import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { album, signIn } from '../../../testing/fixtures';
import { Album } from '../../models/album';
import { AlbumService } from '../../services/album.service';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let page: any;
  const albums = [
    album({ idAlbum: 1, title: 'Gauze' }),
    album({ idAlbum: 2, title: 'Nil', coverArt: null }),
    album({ idAlbum: 3, title: 'Uroboros', stock: 1 }),
  ];

  function render(source: Observable<Album[]>, reducedMotion = false): HTMLElement {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: reducedMotion })));
    TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideHttpClient(), provideRouter([]), { provide: AlbumService, useValue: { findAll: () => source } }],
    });
    fixture = TestBed.createComponent(HomePage);
    page = fixture.componentInstance;
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should feature albums with a cover and list the latest first', () => {
    const element = render(of(albums));

    expect(page.featured().map((item: Album) => item.idAlbum)).toEqual([1, 3]);
    expect(page.latest().map((item: Album) => item.idAlbum)).toEqual([3, 2, 1]);
    expect(element.querySelector('.hero:not(.hero-static)')).not.toBeNull();
  });

  it('should move the carousel forward and back, wrapping around', () => {
    render(of(albums));

    page.next();
    expect(page.current()).toBe(1);
    page.next();
    expect(page.current()).toBe(0);
    page.previous();
    expect(page.current()).toBe(1);
  });

  it('should advance every five seconds unless paused', () => {
    render(of(albums));

    vi.advanceTimersByTime(5000);
    expect(page.current()).toBe(1);

    page.paused.set(true);
    vi.advanceTimersByTime(5000);
    expect(page.current()).toBe(1);
  });

  it('should not rotate when the user prefers reduced motion', () => {
    render(of(albums), true);

    vi.advanceTimersByTime(10000);

    expect(page.current()).toBe(0);
  });

  it('should show the static banner when nothing can be featured', () => {
    const element = render(throwError(() => new Error('down')));

    page.next();
    page.previous();

    expect(page.loading()).toBe(false);
    expect(page.current()).toBe(0);
    expect(element.querySelector('.hero-static')).not.toBeNull();
  });

  it('should confirm additions, warn about stock and hide the notice', () => {
    signIn();
    render(of(albums));

    page.addToCart(albums[2]);
    expect(page.notice().ok).toBe(true);
    page.addToCart(albums[2]);
    expect(page.notice()).toEqual({ text: 'No hay más stock disponible de "Uroboros"', ok: false });

    vi.advanceTimersByTime(3000);
    expect(page.notice()).toBeNull();
  });
});
