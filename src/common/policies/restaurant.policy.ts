import { Injectable } from '@nestjs/common';
import { User } from '../../users/users.types.js';
import { Restaurant } from '../../restaurants/restaurants.types.js';

export type RestaurantAction = 'manage';

@Injectable()
export class RestaurantPolicy {
  can(user: User, action: RestaurantAction, restaurant: Restaurant): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    switch (action) {
      case 'manage':
        return (
          user.roles.includes('restaurant') &&
          user.restaurantId !== undefined &&
          user.restaurantId === restaurant.restaurantId
        );

      default: {
        const unreachable: never = action;
        return unreachable;
      }
    }
  }
}
