import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { profile, signIn } from '../../../testing/fixtures';
import { AccountService } from '../../services/account.service';
import { AlbumService } from '../../services/album.service';
import { OrderService } from '../../services/order.service';
import { ProfilePage } from './profile.page';

describe('ProfilePage', () => {
  let fixture: ComponentFixture<ProfilePage>;
  let page: any;
  let updateProfile: ReturnType<typeof vi.fn>;

  async function render(tab: string | null = null): Promise<void> {
    updateProfile = vi.fn();
    TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(tab ? { tab } : {}) } } },
        { provide: AccountService, useValue: { updateProfile } },
        { provide: OrderService, useValue: { findMine: () => of([]) } },
        { provide: AlbumService, useValue: { findAll: () => of([]) } },
      ],
    });
    fixture = TestBed.createComponent(ProfilePage);
    page = fixture.componentInstance;
    await fixture.whenStable();
  }

  afterEach(() => sessionStorage.clear());

  it('should load the current email in the form', async () => {
    signIn();
    await render();

    expect(page.tab()).toBe('data');
    expect(page.form.controls.email.value).toBe('user1@musicstore.test');
  });

  it('should open the purchases tab for customers when asked', async () => {
    signIn('USER');
    await render('orders');

    expect(page.tab()).toBe('orders');
    expect(fixture.nativeElement.querySelector('app-order-history')).not.toBeNull();
  });

  it('should keep administrators on the data tab', async () => {
    signIn('ADMIN');
    await render('orders');

    expect(page.tab()).toBe('data');
  });

  it('should explain each email error', async () => {
    signIn();
    await render();
    const email = page.form.controls.email;

    expect(page.emailError()).toBeNull();
    email.markAsTouched();
    email.setValue('');
    expect(page.emailError()).toBe('El correo es obligatorio');
    email.setValue(`${'a'.repeat(95)}@mail.cl`);
    expect(page.emailError()).toBe('El correo no puede superar 100 caracteres');
    email.setValue('malo');
    expect(page.emailError()).toBe('Ingresa un correo válido');
  });

  it('should flag a weak password and a mismatched confirmation', async () => {
    signIn();
    await render();

    page.form.patchValue({ password: 'debil', confirmPassword: 'otra' });
    page.form.controls.password.markAsTouched();
    page.form.controls.confirmPassword.markAsTouched();

    expect(page.passwordInvalid()).toBe(true);
    expect(page.mismatch()).toBe(true);
  });

  it('should not call the api with an invalid form', async () => {
    signIn();
    await render();
    page.form.patchValue({ email: '' });

    page.submit();

    expect(updateProfile).not.toHaveBeenCalled();
  });

  it('should update only the email when no password is given', async () => {
    signIn();
    await render();
    updateProfile.mockReturnValue(of(profile()));
    page.form.patchValue({ email: 'Nuevo@MusicStore.test' });

    page.submit();

    expect(updateProfile).toHaveBeenCalledWith({ email: 'nuevo@musicstore.test' });
    expect(page.message()).toEqual({ text: 'Tus datos se actualizaron correctamente', ok: true });
  });

  it('should send the new password and clear the password fields', async () => {
    signIn();
    await render();
    updateProfile.mockReturnValue(of(profile()));
    page.form.patchValue({ password: 'Clave_123', confirmPassword: 'Clave_123' });

    page.submit();

    expect(updateProfile).toHaveBeenCalledWith({ email: 'user1@musicstore.test', password: 'Clave_123' });
    expect(page.form.controls.password.value).toBe('');
    expect(page.form.controls.password.touched).toBe(false);
  });

  it.each([
    [409, 'El correo ya está registrado en otra cuenta'],
    [400, 'Revisa los datos ingresados'],
    [503, 'No se pudo conectar con el servidor. Intenta más tarde'],
  ])('should show the right message for a %i response', async (status, text) => {
    signIn();
    await render();
    updateProfile.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));

    page.submit();

    expect(page.message()).toEqual({ ok: false, text });
    expect(page.saving()).toBe(false);
  });
});
