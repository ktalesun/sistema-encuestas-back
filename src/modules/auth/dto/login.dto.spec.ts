import { validate } from 'class-validator';
import { LoginDto } from './login.dto';

const construir = (datos: Partial<LoginDto>) =>
  Object.assign(new LoginDto(), datos);

describe('LoginDto', () => {
  it('acepta un correo y una contraseña válidos', async () => {
    const errores = await validate(
      construir({ email: 'ana@empresa.com', password: 'Password123!' }),
    );
    expect(errores).toHaveLength(0);
  });

  it('rechaza un correo con formato inválido', async () => {
    const errores = await validate(
      construir({ email: 'no-es-un-correo', password: 'Password123!' }),
    );
    expect(errores.map((e) => e.property)).toContain('email');
  });

  it('rechaza una contraseña vacía', async () => {
    const errores = await validate(
      construir({ email: 'ana@empresa.com', password: '' }),
    );
    expect(errores.map((e) => e.property)).toContain('password');
  });
});
