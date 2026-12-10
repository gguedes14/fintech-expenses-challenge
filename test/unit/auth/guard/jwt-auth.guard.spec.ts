
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from '../../../../src/auth/guard/jwt-auth.guard';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  const jwtServiceMock = {
    verifyAsync: jest.fn(),
  };

  const createExecutionContext = (authorization?: string) => {
    const request: Record<string, any> = {
      headers: {},
    };

    if (authorization) {
      request.headers.authorization = authorization;
    }

    const context = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(request),
      }),
    };

    return {
      context: context as unknown as ExecutionContext,
      request,
    };
  };

  beforeEach(() => {
    jest.clearAllMocks();

    guard = new JwtAuthGuard(jwtServiceMock as unknown as JwtService);
  });

  test('Should allow access with a valid token', async () => {
    const payload = {
      sub: 1,
      email: 'user@email.com',
    };

    jwtServiceMock.verifyAsync.mockResolvedValue(payload);

    const { context, request } = createExecutionContext(
      'Bearer valid-token',
    );

    const result = await guard.canActivate(context);

    expect(result).toBe(true);
    expect(jwtServiceMock.verifyAsync).toHaveBeenCalledWith('valid-token');
    expect(request.user).toEqual(payload);
  });

  test('Should throw when authorization header is missing', async () => {
    const { context } = createExecutionContext();

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(jwtServiceMock.verifyAsync).not.toHaveBeenCalled();
  });

  test('Should throw when token format is invalid', async () => {
    const { context } = createExecutionContext('Invalid token');

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(jwtServiceMock.verifyAsync).not.toHaveBeenCalled();
  });

  test('Should throw when token is invalid or expired', async () => {
    jwtServiceMock.verifyAsync.mockRejectedValue(
      new Error('Invalid token'),
    );

    const { context } = createExecutionContext('Bearer invalid-token');

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(jwtServiceMock.verifyAsync).toHaveBeenCalledWith('invalid-token');
  });
});
