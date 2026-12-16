import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { OrdersService } from '../../orders/orders.service.js';
import { UsersService } from '../../users/users.service.js';
import { OrderAction, OrderPolicy } from '../policies/order.policy.js';
import { ORDER_POLICY_KEY } from '../decorators/check-order-policy.decorator.js';
import { AuthUser } from '../types/authenticated-user.types.js';
import { UserNotFoundError } from '../../users/users.error.js';
import { OrderNotFoundError } from '../../orders/orders.error.js';

@Injectable()
export class OrderPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly orders: OrdersService,
    private readonly users: UsersService,
    private readonly policy: OrderPolicy,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const action = this.reflector.get<OrderAction>(
      ORDER_POLICY_KEY,
      context.getHandler(),
    );

    if (!action) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authUser: AuthUser = request.user;
    const orderId = Number(request.params.id);
    if (!Number.isInteger(orderId)) {
      throw new BadRequestException('order ID must be an integer number');
    }

    const order = await this.orders.findById(orderId, authUser);
    const user = await this.users.findById(authUser.userId);
    if (!user) {
      throw new UserNotFoundError(authUser.userId);
    }

    if (!this.policy.can(user, action, order)) {
      throw new OrderNotFoundError(orderId);
    }
    return true;
  }
}
