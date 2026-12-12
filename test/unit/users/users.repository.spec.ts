import { UsersRepository } from '../../../src/users/users.repository';
import { PrismaService } from '../../../src/database/prisma.service';

const userId = '1';
const mockUser = { id: userId, email: 'email@email.com', name: 'User', password: 'hashedpassword' };

describe('UsersRepository', () => {
  let repository: UsersRepository;

  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    repository = new UsersRepository(
      prismaMock as unknown as PrismaService,
    );
  });

  test('Find user by ID', async () => {
    prismaMock.user.findUnique.mockResolvedValue(mockUser);

    const result = await repository.findById(userId);

    expect(result).toEqual(mockUser);
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { id: userId } });
  });

  test('Find user by email', async () => {
    prismaMock.user.findUnique.mockResolvedValue(mockUser);

    const result = await repository.findByEmail(mockUser.email);

    expect(result).toEqual(mockUser);
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { email: mockUser.email } });
  });

  test('Create user', async () => {
    const newUser = { email: 'newuser@email.com', name: 'New User', password: 'hashedpassword' };
    prismaMock.user.create.mockResolvedValue({ ...newUser, id: 2 });

    const result = await repository.createUser(newUser);

    expect(result).toEqual({ ...newUser, id: 2 });
    expect(prismaMock.user.create).toHaveBeenCalledWith({ data: newUser });
  });
});
