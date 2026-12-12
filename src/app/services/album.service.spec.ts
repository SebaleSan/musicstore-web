import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { album } from '../../testing/fixtures';
import { AlbumRequest } from '../models/album';
import { AlbumService } from './album.service';

describe('AlbumService', () => {
  let service: AlbumService;
  let http: HttpTestingController;
  const { idAlbum, ...request }: { idAlbum: number } & AlbumRequest = album();

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AlbumService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should fetch every album', () => {
    service.findAll().subscribe(albums => expect(albums).toEqual([album()]));

    const call = http.expectOne('/api/albums');
    expect(call.request.method).toBe('GET');
    call.flush([album()]);
  });

  it('should fetch one album by id', () => {
    service.findById(idAlbum).subscribe(found => expect(found).toEqual(album()));

    http.expectOne('/api/albums/1').flush(album());
  });

  it('should create an album', () => {
    service.create(request).subscribe(created => expect(created).toEqual(album()));

    const call = http.expectOne('/api/albums');
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual(request);
    call.flush(album());
  });

  it('should update an album', () => {
    service.update(idAlbum, request).subscribe();

    const call = http.expectOne('/api/albums/1');
    expect(call.request.method).toBe('PUT');
    expect(call.request.body).toEqual(request);
    call.flush(album());
  });

  it('should delete an album', () => {
    service.delete(idAlbum).subscribe();

    const call = http.expectOne('/api/albums/1');
    expect(call.request.method).toBe('DELETE');
    call.flush(null);
  });
});
