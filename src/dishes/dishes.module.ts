import { forwardRef, Module } from '@nestjs/common';
import { DishesController } from './dishes.controller.js';
import { DishesService } from './dishes.service.js';
import { DISHES_REPOSITORY } from './dishes.token.js';
import { InMemoryDishesRepository } from './dishes.repository.js';
import { UsersModule } from '../users/users.module.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';

@Module({
  imports: [UsersModule, forwardRef(() => RestaurantsModule)],
  controllers: [DishesController],
  providers: [
    DishesService,
    { provide: DISHES_REPOSITORY, useClass: InMemoryDishesRepository },
  ],
  exports: [DishesService],
})
export class DishesModule {}
