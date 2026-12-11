import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/types/roles.types.js';
import { LoginDto } from './dto/login.dto.js';
import { User } from '../users/users.types.js';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './auth.types.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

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

  async login(
    dto: LoginDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.users.findByEmail(dto.email);

    const passwordMatches = user
      ? await bcrypt.compare(dto.password, user.passwordHash)
      : false;

    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.issueTokens(user);
  }

  private async issueTokens(
    user: User,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const accessPayload: JwtPayload = {
      sub: user.userId,
      email: user.email,
      roles: user.roles,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(accessPayload, {
        secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
        expiresIn: '15m',
        issuer: 'addis-eats',
        algorithm: 'HS256',
      }),
      this.jwt.signAsync(
        { sub: user.userId },
        {
          secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
          issuer: 'addis-eats',
          algorithm: 'HS256',
        },
      ),
    ]);

    await this.users.setRefreshHash(
      user.userId,
      await bcrypt.hash(refreshToken, 10),
    );

    return { accessToken, refreshToken };
  }

  async refresh(
    presentedToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: number }>(
        presentedToken,
        {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
          issuer: 'addis-eats',
          algorithms: ['HS256'],
        },
      );

      const user = await this.users.findById(payload.sub);

      if (!user || !user.refreshHash) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const matches = await bcrypt.compare(presentedToken, user.refreshHash);

      if (!matches) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.issueTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: number): Promise<{ message: string }> {
    await this.users.setRefreshHash(userId, null);
    return { message: 'Logged out' };
  }
}
