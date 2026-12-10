import { UsersService } from '../../../src/users/users.service';

describe('UsersService', () => {
  let service: UsersService;

  const usersRepositoryMock = {
    findByEmail: jest.fn(),
    createUser: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Create user successfully', async () => {
    const userData = { email: 'email@email.com', name: 'User', password: 'password' };
    usersRepositoryMock.findByEmail.mockResolvedValue(null);
    usersRepositoryMock.createUser.mockResolvedValue({ ...userData, id: 1 });

    service = new UsersService(usersRepositoryMock as any);

    const result = await service.createUser(userData);

    expect(result).toEqual({ message: 'User created successfully' });
    expect(usersRepositoryMock.findByEmail).toHaveBeenCalledWith(userData.email);
    expect(usersRepositoryMock.createUser).toHaveBeenCalled();
  });

  test('Create user with existing email', async () => {
    const userData = { email: 'email@email.com', name: 'User', password: 'password' };
    usersRepositoryMock.findByEmail.mockResolvedValue({ ...userData, id: 1 });

    service = new UsersService(usersRepositoryMock as any);

    await expect(service.createUser(userData)).rejects.toThrow('User with this email already exists');
    expect(usersRepositoryMock.findByEmail).toHaveBeenCalledWith(userData.email);
    expect(usersRepositoryMock.createUser).not.toHaveBeenCalled();
  });
});
