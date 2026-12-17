import { SetMetadata } from '@nestjs/common';
import { RestaurantAction } from '../policies/restaurant.policy.js';

export const RESTAURANT_POLICY_KEY = 'restaurant_policy_action';
export const CheckRestaurantPolicy = (action: RestaurantAction) =>
  SetMetadata(RESTAURANT_POLICY_KEY, action);
