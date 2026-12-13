import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { album, signIn } from '../../../testing/fixtures';
import { Album } from '../../models/album';
import { AlbumService } from '../../services/album.service';
import { AlbumDetailPage } from './album-detail.page';

describe('AlbumDetailPage', () => {
  let fixture: ComponentFixture<AlbumDetailPage>;
  let page: any;
  let findById: ReturnType<typeof vi.fn>;

  async function render(result: Observable<Album>): Promise<HTMLElement> {
    findById = vi.fn(() => result);
    TestBed.configureTestingModule({
      imports: [AlbumDetailPage],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } },
        { provide: AlbumService, useValue: { findById } },
      ],
    });
    fixture = TestBed.createComponent(AlbumDetailPage);
    page = fixture.componentInstance;
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should load the album of the route', async () => {
    const element = await render(of(album()));

    expect(findById).toHaveBeenCalledWith(1);
    expect(element.textContent).toContain('Gauze');
    expect(page.loading()).toBe(false);
  });

  it.each([404, 400])('should say the album does not exist on a %i response', async status => {
    await render(throwError(() => new HttpErrorResponse({ status })));

    expect(page.error()).toBe('El álbum que buscas no existe');
  });

  it('should show a generic error when the server fails', async () => {
    const element = await render(throwError(() => new HttpErrorResponse({ status: 500 })));

    expect(element.textContent).toContain('No se pudo cargar el álbum');
  });

  it('should add the album to the cart until the stock runs out', async () => {
    signIn();
    const lastUnit = album({ stock: 1 });
    await render(of(lastUnit));

    page.addToCart(lastUnit);
    expect(page.notice()).toEqual({ text: 'Se agregó al carrito', ok: true });

    page.addToCart(lastUnit);
    expect(page.notice()).toEqual({ text: 'No hay más stock disponible de este álbum', ok: false });
  });
});
