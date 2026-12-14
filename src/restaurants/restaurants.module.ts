import { Module } from '@nestjs/common';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantsService } from './restaurants.service.js';
import { RESTAURANTS_REPOSITORY } from './restaurants.token.js';
import { InMemoryRestaurantsRepository } from './restaurants.repository.js';

@Module({
  controllers: [RestaurantsController],
  providers: [
    RestaurantsService,
    {
      provide: RESTAURANTS_REPOSITORY,
      useClass: InMemoryRestaurantsRepository,
    },
  ],
  exports: [RestaurantsService],
})
export class RestaurantsModule {}
