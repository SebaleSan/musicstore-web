import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { profile } from '../../../testing/fixtures';
import { AccountService } from '../../services/account.service';
import { AuthService } from '../../services/auth.service';
import { RegisterPage } from './register.page';

describe('RegisterPage', () => {
  let fixture: ComponentFixture<RegisterPage>;
  let page: any;
  let register: ReturnType<typeof vi.fn>;
  let login: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.spyOn>;
  const valid = { username: 'Nuevo_1', email: 'Nuevo@MusicStore.test', password: 'Clave_123', confirmPassword: 'Clave_123' };

  beforeEach(async () => {
    register = vi.fn();
    login = vi.fn();
    TestBed.configureTestingModule({
      imports: [RegisterPage],
      providers: [
        provideRouter([]),
        { provide: AccountService, useValue: { register } },
        { provide: AuthService, useValue: { login } },
      ],
    });
    fixture = TestBed.createComponent(RegisterPage);
    page = fixture.componentInstance;
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await fixture.whenStable();
  });

  function touch(field: string, value: string): void {
    page.form.controls[field].setValue(value);
    page.form.controls[field].markAsTouched();
  }

  it('should not show errors before a field is touched', () => {
    expect(page.usernameError()).toBeNull();
    expect(page.emailError()).toBeNull();
    expect(page.passwordError()).toBeNull();
    expect(page.confirmError()).toBeNull();
  });

  it('should explain each username error', () => {
    touch('username', '');
    expect(page.usernameError()).toBe('El usuario es obligatorio');
    touch('username', 'ab');
    expect(page.usernameError()).toBe('El usuario debe tener entre 3 y 50 caracteres');
    touch('username', 'con espacio');
    expect(page.usernameError()).toBe('Solo letras, números y guion bajo, sin espacios');
    touch('username', 'valido_1');
    expect(page.usernameError()).toBeNull();
  });

  it('should explain each email error', () => {
    touch('email', '');
    expect(page.emailError()).toBe('El correo es obligatorio');
    touch('email', `${'a'.repeat(95)}@mail.cl`);
    expect(page.emailError()).toBe('El correo no puede superar 100 caracteres');
    touch('email', 'correo@sin');
    expect(page.emailError()).toBe('Ingresa un correo válido');
  });

  it('should explain the password and confirmation errors', async () => {
    touch('password', '');
    expect(page.passwordError()).toBe('La contraseña es obligatoria');
    touch('password', 'debil');
    expect(page.passwordError()).toBe('La contraseña no cumple los requisitos');
    touch('confirmPassword', '');
    expect(page.confirmError()).toBe('Confirma tu contraseña');
    touch('confirmPassword', 'otra');
    expect(page.confirmError()).toBe('Las contraseñas no coinciden');
    touch('password', 'Clave_123');
    touch('confirmPassword', 'Clave_123');
    expect(page.confirmError()).toBeNull();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('.text-success').length).toBeGreaterThan(0);
  });

  it('should not call the api with an invalid form', () => {
    page.submit();

    expect(page.form.controls.username.touched).toBe(true);
    expect(register).not.toHaveBeenCalled();
  });

  it('should register, sign in and go home', () => {
    register.mockReturnValue(of(profile()));
    login.mockReturnValue(of(profile()));
    page.form.setValue(valid);

    page.submit();

    expect(register).toHaveBeenCalledWith({ username: 'nuevo_1', email: 'nuevo@musicstore.test', password: 'Clave_123' });
    expect(login).toHaveBeenCalledWith('nuevo_1', 'Clave_123');
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it.each([
    [409, 'El nombre de usuario o el correo ya están registrados'],
    [400, 'Revisa los datos ingresados'],
    [500, 'No se pudo conectar con el servidor. Intenta más tarde'],
  ])('should show the right message for a %i response', (status, message) => {
    register.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));
    page.form.setValue(valid);

    page.submit();

    expect(page.error()).toBe(message);
    expect(page.saving()).toBe(false);
  });
});
