import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { hash } from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async createUser(data: CreateUserDto) {
    const userExists = await this.usersRepository.findByEmail(data.email);

    if (userExists) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await hash(data.password, 10);

    await this.usersRepository.createUser({
      email: data.email,
      name: data.name,
      password: hashedPassword,
    });

    return { message: 'User created successfully' };
  }
}
