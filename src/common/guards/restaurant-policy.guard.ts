import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RestaurantsService } from '../../restaurants/restaurants.service.js';
import { UsersService } from '../../users/users.service.js';
import {
  RestaurantAction,
  RestaurantPolicy,
} from '../policies/restaurant.policy.js';
import { RESTAURANT_POLICY_KEY } from '../decorators/check-restaurant-policy.decorator.js';
import { AuthUser } from '../types/authenticated-user.types.js';
import { UserNotFoundError } from '../../users/users.error.js';
import { RestaurantNotFoundError } from '../../restaurants/restaurants.error.js';

@Injectable()
export class RestaurantPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly restaurants: RestaurantsService,
    private readonly users: UsersService,
    private readonly policy: RestaurantPolicy,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const action = this.reflector.get<RestaurantAction>(
      RESTAURANT_POLICY_KEY,
      context.getHandler(),
    );

    if (!action) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const authUser: AuthUser = request.user;
    const restaurantId = Number(request.params.id);
    if (!Number.isInteger(restaurantId)) {
      throw new BadRequestException('order ID must be an integer number');
    }
    const restaurant = await this.restaurants.findById(restaurantId);
    const user = await this.users.findById(authUser.userId);
    if (!user) {
      throw new UserNotFoundError(authUser.userId);
    }

    if (!this.policy.can(user, action, restaurant)) {
      throw new RestaurantNotFoundError(restaurantId);
    }
    return true;
  }
}
