import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { album } from '../../../testing/fixtures';
import { Album } from '../../models/album';
import { AlbumService } from '../../services/album.service';
import { AdminAlbumsPage } from './admin-albums.page';

describe('AdminAlbumsPage', () => {
  let fixture: ComponentFixture<AdminAlbumsPage>;
  let page: any;
  let service: { findAll: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> };
  const nil = album({ idAlbum: 2, title: 'Nil', artist: 'The Gazette', coverArt: null });
  const form = { artist: ' Dir en grey ', title: ' Uroboros ', year: 2008, genre: ' Visual Kei ', price: 44990, stock: 12, coverArt: ' ' };

  async function render(albums: Observable<Album[]> = of([album(), nil])): Promise<void> {
    service = { findAll: vi.fn(() => albums), create: vi.fn(), update: vi.fn(), delete: vi.fn() };
    TestBed.configureTestingModule({ imports: [AdminAlbumsPage], providers: [{ provide: AlbumService, useValue: service }] });
    fixture = TestBed.createComponent(AdminAlbumsPage);
    page = fixture.componentInstance;
    await fixture.whenStable();
  }

  beforeEach(() => vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined));

  afterEach(() => vi.restoreAllMocks());

  it('should list the catalog', async () => {
    await render();

    expect(page.loading()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('2 álbumes en el catálogo');
  });

  it('should show an error when the catalog cannot be loaded', async () => {
    await render(throwError(() => new Error('down')));

    expect(page.message()).toEqual({ text: 'No se pudo cargar el catálogo. Intenta más tarde', ok: false });
  });

  it('should explain each field error once touched', async () => {
    await render();
    expect(page.error('artist')).toBeNull();

    page.form.patchValue({ year: 1800, price: -1, stock: 1.5, coverArt: 'x'.repeat(256) });
    page.form.markAllAsTouched();

    expect(page.error('artist')).toBe('El artista es obligatorio');
    expect(page.error('year')).toBe('El año debe ser 1900 o posterior');
    expect(page.error('price')).toBe('El precio no puede ser negativo');
    expect(page.error('stock')).toBe('Ingresa un número entero');
    expect(page.error('coverArt')).toBe('Máximo 255 caracteres');
  });

  it('should not save an invalid form', async () => {
    await render();

    page.submit();

    expect(service.create).not.toHaveBeenCalled();
    expect(page.form.controls.title.touched).toBe(true);
  });

  it('should create an album with trimmed values', async () => {
    await render();
    const created = album({ idAlbum: 3, title: 'Uroboros' });
    service.create.mockReturnValue(of(created));
    page.form.setValue(form);

    page.submit();

    expect(service.create).toHaveBeenCalledWith({
      artist: 'Dir en grey', title: 'Uroboros', year: 2008, genre: 'Visual Kei', price: 44990, stock: 12, coverArt: null,
    });
    expect(page.albums()).toHaveLength(3);
    expect(page.message()).toEqual({ text: 'Se creó "Uroboros"', ok: true });
    expect(page.editingId()).toBeNull();
  });

  it('should load an album into the form and update it', async () => {
    await render();
    page.edit(nil);

    expect(page.editingId()).toBe(2);
    expect(page.form.controls.coverArt.value).toBe('');
    expect(window.scrollTo).toHaveBeenCalled();

    service.update.mockReturnValue(of({ ...nil, stock: 9 }));
    page.form.patchValue({ stock: 9 });
    page.submit();

    expect(service.update).toHaveBeenCalledWith(2, expect.objectContaining({ stock: 9 }));
    expect(page.albums().find((item: Album) => item.idAlbum === 2).stock).toBe(9);
    expect(page.message()).toEqual({ text: 'Se actualizó "Nil"', ok: true });
  });

  it('should cancel the edition', async () => {
    await render();
    page.edit(album());

    page.cancel();

    expect(page.editingId()).toBeNull();
    expect(page.form.controls.title.value).toBeNull();
  });

  it.each([
    [400, { fields: { price: 'El precio es obligatorio' } }, { text: 'Revisa los datos ingresados', ok: false, fields: ['El precio es obligatorio'] }],
    [400, null, { text: 'Revisa los datos ingresados', ok: false, fields: [] }],
    [401, null, { text: 'Tu sesión no es válida. Vuelve a iniciar sesión', ok: false }],
    [403, null, { text: 'No tienes permisos para esta acción', ok: false }],
    [404, null, { text: 'El álbum ya no existe', ok: false }],
    [500, null, { text: 'No se pudo conectar con el servidor. Intenta más tarde', ok: false }],
  ])('should explain a %i response when saving', async (status, error, message) => {
    await render();
    service.create.mockReturnValue(throwError(() => new HttpErrorResponse({ status, error })));
    page.form.setValue(form);

    page.submit();

    expect(page.message()).toEqual(message);
    expect(page.saving()).toBe(false);
  });

  it('should not delete without confirmation', async () => {
    await render();
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    page.remove(nil);

    expect(service.delete).not.toHaveBeenCalled();
  });

  it('should delete the album being edited and reset the form', async () => {
    await render();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    service.delete.mockReturnValue(of(undefined));
    page.edit(nil);

    page.remove(nil);

    expect(page.albums().map((item: Album) => item.idAlbum)).toEqual([1]);
    expect(page.editingId()).toBeNull();
    expect(page.message()).toEqual({ text: 'Se eliminó "Nil"', ok: true });
  });

  it('should delete an album while editing another one', async () => {
    await render();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    service.delete.mockReturnValue(of(undefined));
    page.edit(album());

    page.remove(nil);

    expect(page.editingId()).toBe(1);
  });

  it('should explain a failed deletion', async () => {
    await render();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    service.delete.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));

    page.remove(nil);

    expect(page.message()).toEqual({ text: 'El álbum ya no existe', ok: false });
    expect(page.albums()).toHaveLength(2);
  });
});
