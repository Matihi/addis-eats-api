import { Inject, Injectable } from '@nestjs/common';
import { USERS_REPOSITORY } from './users.token.js';
import type { User, UsersRepository } from './users.types.js';
import { emailToLowerCase } from './users.utils.js';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_REPOSITORY) private readonly repository: UsersRepository,
  ) {}

  async findByEmail(email: string): Promise<User | undefined> {
    return this.repository.findByEmail(emailToLowerCase(email));
  }

  async findById(userId: number): Promise<User | undefined> {
    return this.repository.findById(userId);
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<User> {
    const userWithoutId: Omit<User, 'userId'> = {
      name: data.name,
      email: emailToLowerCase(data.email),
      passwordHash: data.passwordHash,
      roles: ['customer'],
      refreshHash: null,
    };

    return this.repository.save(userWithoutId);
  }

  async setRefreshHash(userId: number, hash: string | null): Promise<void> {
    await this.repository.setRefreshHash(userId, hash);
  }
}
