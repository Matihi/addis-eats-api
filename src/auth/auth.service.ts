import { ConflictException, Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/types/roles.types.js';

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ userId: number; email: string; roles: Role[] }> {
    const existingUser = await this.users.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.users.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    return {
      userId: user.userId,
      email: user.email,
      roles: user.roles,
    };
  }
}
