import { Injectable } from '@nestjs/common';
import type { User, UsersRepository } from './users.types.js';

@Injectable()
export class InMemoryUsersRepository implements UsersRepository {
  private users = new Map<number, User>();
  private nextId = 1;

  async findByEmail(email: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }

    return undefined;
  }

  async findById(userId: number): Promise<User | undefined> {
    return this.users.get(userId);
  }

  async save(UserData: Omit<User, 'userId'>): Promise<User> {
    const userId = this.nextId++;

    const user: User = {
      userId,
      ...UserData,
    };

    this.users.set(userId, user);
    return user;
  }

  async setRefreshHash(userId: number, hash: string | null): Promise<void> {
    const user = this.users.get(userId);

    if (user) {
      user.refreshHash = hash;
    }
  }
}
