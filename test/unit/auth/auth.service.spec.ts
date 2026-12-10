
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../../../src/auth/auth.service';
import { UsersRepository } from '../../../src/users/users.repository';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;

  const usersRepositoryMock = {
    findByEmail: jest.fn(),
  };

  const jwtServiceMock = {
    signAsync: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new AuthService(
      usersRepositoryMock as unknown as UsersRepository,
      jwtServiceMock as unknown as JwtService,
    );
  });

  test('Should authenticate user successfully', async () => {
    const loginData = {
      email: 'user@email.com',
      password: 'password123',
    };

    const user = {
      id: 1,
      email: loginData.email,
      password: 'hashedPassword',
    };

    usersRepositoryMock.findByEmail.mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwtServiceMock.signAsync.mockResolvedValue('fake-access-token');

    const result = await service.login(loginData);

    expect(usersRepositoryMock.findByEmail).toHaveBeenCalledWith(
      loginData.email,
    );

    expect(bcrypt.compare).toHaveBeenCalledWith(
      loginData.password,
      user.password,
    );

    expect(jwtServiceMock.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
    });

    expect(result).toEqual({
      accessToken: 'fake-access-token',
    });
  });

  test('Should throw when user does not exist', async () => {
    const loginData = {
      email: 'user@email.com',
      password: 'password123',
    };

    usersRepositoryMock.findByEmail.mockResolvedValue(null);

    await expect(service.login(loginData)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(bcrypt.compare).not.toHaveBeenCalled();
    expect(jwtServiceMock.signAsync).not.toHaveBeenCalled();
  });

  test('Should throw when password is invalid', async () => {
    const loginData = {
      email: 'user@email.com',
      password: 'wrongPassword',
    };

    const user = {
      id: 1,
      email: loginData.email,
      password: 'hashedPassword',
    };

    usersRepositoryMock.findByEmail.mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(service.login(loginData)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(jwtServiceMock.signAsync).not.toHaveBeenCalled();
  });
});
