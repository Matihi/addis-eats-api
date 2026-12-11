import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { USERS_REPOSITORY } from './users.token.js';
import { InMemoryUsersRepository } from './users.repository.js';

@Module({
  controllers: [],
  providers: [
    UsersService,
    { provide: USERS_REPOSITORY, useClass: InMemoryUsersRepository },
  ],
  exports: [UsersService],
})
export class UsersModule {}
