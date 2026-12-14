import { Module } from '@nestjs/common';
import { DishesController } from './dishes.controller.js';
import { DishesService } from './dishes.service.js';
import { DISHES_REPOSITORY } from './dishes.token.js';
import { InMemoryDishesRepository } from './dishes.repository.js';

@Module({
  controllers: [DishesController],
  providers: [
    DishesService,
    { provide: DISHES_REPOSITORY, useClass: InMemoryDishesRepository },
  ],
})
export class DishesModule {}
