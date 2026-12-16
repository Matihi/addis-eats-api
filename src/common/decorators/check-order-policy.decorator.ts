import { SetMetadata } from '@nestjs/common';
import { OrderAction } from '../policies/order.policy.js';

export const ORDER_POLICY_KEY = 'order_policy_action';
export const CheckOrderPolicy = (action: OrderAction) =>
  SetMetadata(ORDER_POLICY_KEY, action);
