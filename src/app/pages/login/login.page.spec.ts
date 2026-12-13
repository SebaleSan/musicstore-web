import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { profile } from '../../../testing/fixtures';
import { AuthService } from '../../services/auth.service';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let page: any;
  let login: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    login = vi.fn();
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), { provide: AuthService, useValue: { login } }],
    });
    fixture = TestBed.createComponent(LoginPage);
    page = fixture.componentInstance;
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await fixture.whenStable();
  });

  function submitForm(): void {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
  }

  it('should mark the fields as touched and not call the api when the form is empty', () => {
    submitForm();

    expect(page.invalid('username')).toBe(true);
    expect(page.invalid('password')).toBe(true);
    expect(login).not.toHaveBeenCalled();
  });

  it('should sign in with a normalized username and go home', () => {
    login.mockReturnValue(of(profile()));
    page.form.setValue({ username: '  User1 ', password: 'User1_1234' });

    submitForm();

    expect(login).toHaveBeenCalledWith('user1', 'User1_1234');
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('should show a message for wrong credentials', () => {
    login.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 401 })));
    page.form.setValue({ username: 'user1', password: 'bad' });

    submitForm();

    expect(page.error()).toBe('Usuario o contraseña incorrectos');
    expect(page.loading()).toBe(false);
  });

  it('should show a message when the server is unreachable', async () => {
    login.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    page.form.setValue({ username: 'user1', password: 'User1_1234' });

    submitForm();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No se pudo conectar con el servidor');
  });
});
