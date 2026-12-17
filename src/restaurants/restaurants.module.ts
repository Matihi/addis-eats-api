import { forwardRef, Module } from '@nestjs/common';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantsService } from './restaurants.service.js';
import { RESTAURANTS_REPOSITORY } from './restaurants.token.js';
import { InMemoryRestaurantsRepository } from './restaurants.repository.js';
import { DishesModule } from '../dishes/dishes.module.js';
import { RestaurantPolicy } from '../common/policies/restaurant.policy.js';
import { ImagesModule } from '../images/images.module.js';
import { UsersModule } from '../users/users.module.js';
import { STORAGE_SERVICE } from '../common/storage/storage.token.js';
import { LocalStorageService } from '../common/storage/local-storage.service.js';

@Module({
  imports: [forwardRef(() => DishesModule), ImagesModule, UsersModule],
  controllers: [RestaurantsController],
  providers: [
    RestaurantsService,
    {
      provide: RESTAURANTS_REPOSITORY,
      useClass: InMemoryRestaurantsRepository,
    },
    RestaurantPolicy,
    { provide: STORAGE_SERVICE, useClass: LocalStorageService },
  ],
  exports: [RestaurantsService, RestaurantPolicy],
})
export class RestaurantsModule {}
