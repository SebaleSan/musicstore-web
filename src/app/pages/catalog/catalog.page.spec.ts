import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { album, signIn } from '../../../testing/fixtures';
import { Album } from '../../models/album';
import { AlbumService } from '../../services/album.service';
import { CatalogPage } from './catalog.page';

describe('CatalogPage', () => {
  let fixture: ComponentFixture<CatalogPage>;
  let page: any;
  const albums = [album(), album({ idAlbum: 2, title: 'Nil', artist: 'The Gazette', stock: 1 })];

  async function render(source: Observable<Album[]>): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      imports: [CatalogPage],
      providers: [provideHttpClient(), provideRouter([]), { provide: AlbumService, useValue: { findAll: () => source } }],
    });
    fixture = TestBed.createComponent(CatalogPage);
    page = fixture.componentInstance;
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  afterEach(() => {
    vi.useRealTimers();
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should list every album', async () => {
    const element = await render(of(albums));

    expect(page.loading()).toBe(false);
    expect(element.textContent).toContain('Gauze');
    expect(element.textContent).toContain('Nil');
  });

  it('should filter by title or artist ignoring case', async () => {
    const element = await render(of(albums));
    const search = element.querySelector<HTMLInputElement>('input[type="search"]')!;

    search.value = ' GAZETTE ';
    search.dispatchEvent(new Event('input'));

    expect(page.filtered().map((item: Album) => item.title)).toEqual(['Nil']);
    page.query.set('gau');
    expect(page.filtered().map((item: Album) => item.title)).toEqual(['Gauze']);
  });

  it('should show an error when the catalog cannot be loaded', async () => {
    const element = await render(throwError(() => new Error('down')));

    expect(element.textContent).toContain('No se pudo cargar el catálogo');
  });

  it('should confirm additions, warn about stock and hide the notice after three seconds', async () => {
    signIn();
    await render(of(albums));
    vi.useFakeTimers();

    page.addToCart(albums[1]);
    expect(page.notice()).toEqual({ text: '"Nil" se agregó al carrito', ok: true });

    page.addToCart(albums[1]);
    expect(page.notice()).toEqual({ text: 'No hay más stock disponible de "Nil"', ok: false });

    vi.advanceTimersByTime(3000);
    expect(page.notice()).toBeNull();
  });
});
