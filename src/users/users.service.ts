import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { USERS_REPOSITORY } from './users.token.js';
import type { User, UsersRepository } from './users.types.js';
import { emailToLowerCase } from './users.utils.js';
import { Role } from '../common/types/roles.types.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @Inject(USERS_REPOSITORY) private readonly repository: UsersRepository,
  ) {}

  async onModuleInit() {
    await this.seedStaffAndCouriers();
    await this.seedUserRestaurants();
  }

  private async seedStaffAndCouriers() {
    const usersToSeed: {
      name?: string;
      email?: string;
      password?: string;
      roles: Role[];
    }[] = [
      {
        name: process.env.STAFF1_NAME,
        email: process.env.STAFF1_EMAIL,
        password: process.env.STAFF1_PASSWORD,
        roles: ['staff'],
      },
      {
        name: process.env.STAFF2_NAME,
        email: process.env.STAFF2_EMAIL,
        password: process.env.STAFF2_PASSWORD,
        roles: ['staff'],
      },
      {
        name: process.env.COURIER1_NAME,
        email: process.env.COURIER1_EMAIL,
        password: process.env.COURIER1_PASSWORD,
        roles: ['courier'],
      },
      {
        name: process.env.COURIER2_NAME,
        email: process.env.COURIER2_EMAIL,
        password: process.env.COURIER2_PASSWORD,
        roles: ['courier'],
      },
    ];

    for (const seed of usersToSeed) {
      if (!seed.name || !seed.email || !seed.password) {
        continue;
      }

      const lowerCaseEmail = emailToLowerCase(seed.email);
      const existing = await this.repository.findByEmail(lowerCaseEmail);
      if (existing) {
        continue;
      }

      const passwordHash = await bcrypt.hash(seed.password, 10);

      await this.repository.save({
        name: seed.name,
        email: lowerCaseEmail,
        passwordHash,
        roles: seed.roles,
        refreshHash: null,
      });
    }
  }

  private async seedUserRestaurants() {
    const usersToSeed: {
      name: string | undefined;
      email: string | undefined;
      password: string | undefined;
      roles: Role[];
      restaurantId: number;
    }[] = [
      {
        name: process.env.RESTAURANT1_NAME,
        email: process.env.RESTAURANT1_EMAIL,
        password: process.env.RESTAURANT1_PASSWORD,
        roles: ['restaurant'],
        restaurantId: Number(process.env.RESTAURANT1_ID),
      },
      {
        name: process.env.RESTAURANT2_NAME,
        email: process.env.RESTAURANT2_EMAIL,
        password: process.env.RESTAURANT2_PASSWORD,
        roles: ['restaurant'],
        restaurantId: Number(process.env.RESTAURANT2_ID),
      },
    ];

    for (const seed of usersToSeed) {
      if (
        !seed.name ||
        !seed.email ||
        !seed.password ||
        !(Number.isInteger(seed.restaurantId) && seed.restaurantId > 0)
      ) {
        continue;
      }

      const lowerCaseEmail = emailToLowerCase(seed.email);
      const existing = await this.repository.findByEmail(lowerCaseEmail);
      if (existing) {
        continue;
      }

      const passwordHash = await bcrypt.hash(seed.password, 10);

      await this.repository.save({
        name: seed.name,
        email: lowerCaseEmail,
        passwordHash,
        roles: seed.roles,
        refreshHash: null,
        restaurantId: seed.restaurantId,
      });
    }
  }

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
