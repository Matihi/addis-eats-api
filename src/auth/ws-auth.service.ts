import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { Socket } from 'socket.io';
import { AuthUser } from '../common/types/authenticated-user.types.js';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from './auth.types.js';

@Injectable()
export class WsAuthService {
  private readonly logger = new Logger(WsAuthService.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  async fromHandShake(client: Socket): Promise<AuthUser | null> {
    const token = client.handshake.headers['authorization'];
    if (typeof token !== 'string' || token.length === 0) {
      return null;
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        algorithms: ['HS256'],
        issuer: 'addis-eats',
      });
    } catch (error) {
      this.logger.warn(
        'Rejected socket handshake with an invalid access token',
      );
      return null;
    }

    if (!payload || typeof payload !== 'object') {
      return null;
    }

    const subject = payload.sub;
    const userId =
      typeof subject === 'number'
        ? subject
        : typeof subject === 'string' && /^\d+$/.test(subject)
          ? Number(subject)
          : NaN;

    if (!Number.isSafeInteger(userId) || userId < 1) {
      return null;
    }

    const user = await this.users.findById(userId);
    if (!user) {
      return null;
    }
    return { userId: user.userId, email: user.email, roles: user.roles };
  }
}
