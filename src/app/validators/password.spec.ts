import { FormControl, FormGroup } from '@angular/forms';
import { PASSWORD_PATTERN, matchFields, passwordStrength } from './password';

describe('password validators', () => {
  describe('passwordStrength', () => {
    it('should accept a password that meets every rule', () => {
      expect(passwordStrength(new FormControl('Clave_123'))).toBeNull();
    });

    it('should not flag an empty value', () => {
      expect(passwordStrength(new FormControl(''))).toBeNull();
      expect(passwordStrength(new FormControl(null))).toBeNull();
    });

    it('should list every rule a weak password fails', () => {
      expect(passwordStrength(new FormControl('abc def'))).toEqual({
        passwordStrength: ['length', 'uppercase', 'number', 'symbol', 'spaces'],
      });
    });

    it('should not accept a password longer than 100 characters', () => {
      expect(passwordStrength(new FormControl(`Aa1!${'x'.repeat(97)}`))).toEqual({ passwordStrength: ['length'] });
    });
  });

  describe('matchFields', () => {
    let form: FormGroup;

    beforeEach(() => {
      form = new FormGroup(
        { password: new FormControl('Clave_123'), confirm: new FormControl('') },
        { validators: matchFields('password', 'confirm') },
      );
    });

    it('should report a mismatch when the fields differ', () => {
      expect(form.hasError('mismatch')).toBe(true);
    });

    it('should accept matching fields', () => {
      form.controls['confirm'].setValue('Clave_123');
      expect(form.hasError('mismatch')).toBe(false);
    });
  });

  describe('PASSWORD_PATTERN', () => {
    const pattern = new RegExp(`^${PASSWORD_PATTERN}$`);

    it('should match a strong password', () => {
      expect(pattern.test('Clave_123')).toBe(true);
    });

    it('should not match a password without a symbol', () => {
      expect(pattern.test('Clave1234')).toBe(false);
    });
  });
});
