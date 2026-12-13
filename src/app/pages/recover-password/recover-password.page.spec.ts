import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RecoverPasswordPage } from './recover-password.page';

describe('RecoverPasswordPage', () => {
  let fixture: ComponentFixture<RecoverPasswordPage>;
  let page: any;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [RecoverPasswordPage], providers: [provideRouter([])] });
    fixture = TestBed.createComponent(RecoverPasswordPage);
    page = fixture.componentInstance;
    await fixture.whenStable();
  });

  function touch(field: string, value: string): void {
    page.form.controls[field].setValue(value);
    page.form.controls[field].markAsTouched();
  }

  it('should not show errors before the fields are touched', () => {
    expect(page.usernameError()).toBeNull();
    expect(page.emailError()).toBeNull();
  });

  it('should explain each username error', () => {
    touch('username', '');
    expect(page.usernameError()).toBe('El usuario es obligatorio');
    touch('username', 'ab');
    expect(page.usernameError()).toBe('El usuario debe tener entre 3 y 50 caracteres');
    touch('username', 'user-1');
    expect(page.usernameError()).toBe('Solo letras, números y guion bajo, sin espacios');
  });

  it('should explain each email error', () => {
    touch('email', '');
    expect(page.emailError()).toBe('El correo es obligatorio');
    touch('email', `${'a'.repeat(95)}@mail.cl`);
    expect(page.emailError()).toBe('El correo no puede superar 100 caracteres');
    touch('email', 'correo');
    expect(page.emailError()).toBe('Ingresa un correo válido');
  });

  it('should not confirm the request with an invalid form', () => {
    page.submit();

    expect(page.sentTo()).toBeNull();
    expect(page.form.controls.email.touched).toBe(true);
  });

  it('should confirm where the instructions were sent', async () => {
    page.form.setValue({ username: 'user1', email: 'User1@MusicStore.test' });

    page.submit();
    await fixture.whenStable();

    expect(page.sentTo()).toBe('user1@musicstore.test');
    expect(fixture.nativeElement.textContent).toContain('user1@musicstore.test');
  });
});
