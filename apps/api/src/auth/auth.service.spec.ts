import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Artisan } from '../artisans/schemas/artisan.schema';
import { AuthService, DEMO_USER_EMAIL } from './auth.service';
import { hashPassword } from './password.util';
import { User, UserRole } from './schemas/user.schema';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: { sign: jest.Mock };
  let userModel: jest.Mock & { findOne: jest.Mock; findById: jest.Mock };
  let artisanModel: jest.Mock & { findOne: jest.Mock };

  const demoUser = {
    id: '65f000000000000000000099',
    name: 'Elena Vance (Demo)',
    email: DEMO_USER_EMAIL,
    passwordHash: hashPassword('demo1234'),
    role: UserRole.ARTISAN,
    artisanId: '65f000000000000000000001',
    isDemo: true,
  };

  beforeEach(async () => {
    const saveUser = jest.fn().mockResolvedValue(demoUser);
    userModel = Object.assign(jest.fn().mockImplementation(() => ({ save: saveUser })), {
      findOne: jest.fn(),
      findById: jest.fn(),
    });
    artisanModel = Object.assign(
      jest.fn().mockImplementation(() => ({
        save: jest.fn().mockResolvedValue({ _id: '65f000000000000000000001' }),
      })),
      { findOne: jest.fn() },
    );
    jwtService = { sign: jest.fn().mockReturnValue('signed-jwt-token') };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Artisan.name), useValue: artisanModel },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  it('logs into demo mode with one click and signs JWT', async () => {
    userModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(demoUser) });

    const payload = await service.loginDemo();

    expect(payload.accessToken).toBe('signed-jwt-token');
    expect(payload.user.email).toBe(DEMO_USER_EMAIL);
    expect(payload.user.isDemo).toBe(true);
  });

  it('validates user credentials on login', async () => {
    userModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(demoUser) });

    const payload = await service.login({
      email: DEMO_USER_EMAIL,
      password: 'demo1234',
    });

    expect(payload.accessToken).toBe('signed-jwt-token');
  });

  it('throws UnauthorizedException for invalid password', async () => {
    userModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(demoUser) });

    await expect(
      service.login({ email: DEMO_USER_EMAIL, password: 'wrong-password' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('throws ConflictException when registering duplicate email', async () => {
    userModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(demoUser) });

    await expect(
      service.register({
        name: 'Duplicate',
        email: DEMO_USER_EMAIL,
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
