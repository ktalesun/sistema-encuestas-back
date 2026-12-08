import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UsuarioService } from '../usuario/usuario.service';
import { AuthService } from './auth.service';

// bcrypt es un módulo nativo: se simula para que la prueba sea unitaria y rápida.
jest.mock('bcrypt', () => ({ compare: jest.fn() }));

describe('AuthService.login', () => {
  let service: AuthService;
  const usuarioService = { findByEmail: jest.fn(), findOne: jest.fn() };
  const jwtService = { sign: jest.fn().mockReturnValue('token-falso') };
  const compareMock = bcrypt.compare as unknown as jest.Mock;

  const dto = { email: 'ana@empresa.com', password: 'Password123!' };

  // Usuario válido de base; cada prueba lo modifica según el caso.
  const usuarioBase = () => ({
    id_usuario: 'u-1',
    nombre: 'Ana',
    email: dto.email,
    password: 'hash',
    estado: 'activo',
    empresa_id: 'e-1',
    rol_id: 'r-1',
    empresa: {
      id_empresa: 'e-1',
      nombre: 'Empresa SA',
      estado: 'activa',
      fecha_expiracion: new Date(Date.now() + 86_400_000),
    },
    rol: { id_rol: 'r-1', nombre: 'admin', permisos: ['encuestas:crear'] },
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsuarioService, useValue: usuarioService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('rechaza un correo que no existe', async () => {
    usuarioService.findByEmail.mockResolvedValue(null);
    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
  });

  it('rechaza un usuario inactivo', async () => {
    usuarioService.findByEmail.mockResolvedValue({
      ...usuarioBase(),
      estado: 'inactivo',
    });
    await expect(service.login(dto)).rejects.toThrow('Cuenta inactiva');
  });

  it('rechaza una empresa con licencia inactiva', async () => {
    const u = usuarioBase();
    u.empresa.estado = 'inactiva';
    usuarioService.findByEmail.mockResolvedValue(u);
    await expect(service.login(dto)).rejects.toThrow('Licencia inactiva');
  });

  it('rechaza una licencia expirada', async () => {
    const u = usuarioBase();
    u.empresa.fecha_expiracion = new Date(Date.now() - 86_400_000);
    usuarioService.findByEmail.mockResolvedValue(u);
    await expect(service.login(dto)).rejects.toThrow(ForbiddenException);
    await expect(service.login(dto)).rejects.toThrow('Licencia expirada');
  });

  it('rechaza una contraseña incorrecta', async () => {
    usuarioService.findByEmail.mockResolvedValue(usuarioBase());
    compareMock.mockResolvedValue(false);
    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('devuelve el token y los datos del usuario cuando las credenciales son válidas', async () => {
    usuarioService.findByEmail.mockResolvedValue(usuarioBase());
    compareMock.mockResolvedValue(true);

    const resultado = await service.login(dto);

    expect(resultado.access_token).toBe('token-falso');
    expect(resultado.usuario.email).toBe(dto.email);
    expect(resultado.usuario.rol.permisos).toEqual(['encuestas:crear']);
    expect(jwtService.sign).toHaveBeenCalledWith(
      expect.objectContaining({ sub: 'u-1', empresa_id: 'e-1', rol: 'admin' }),
    );
  });
});
