import { Inject, Injectable } from '@nestjs/common';
import { ORDERS_REPOSITORY } from './orders.token.js';
import type { Order, OrdersRepository } from './orders.types.js';
import { AuthUser } from '../common/types/authenticated-user.types.js';
import { UsersService } from '../users/users.service.js';
import { UserNotFoundError } from '../users/users.error.js';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(ORDERS_REPOSITORY) private readonly orders: OrdersRepository,
    private readonly users: UsersService,
  ) {}

  async findAll(user: AuthUser): Promise<Order[]> {
    const orders = await this.orders.findAll();
    const filteredOrder = new Set<Order>();

    if (user.roles.includes('staff')) {
      return orders;
    }

    const returnedUser = await this.users.findById(user.userId);
    if (!returnedUser) {
      throw new UserNotFoundError(user.userId);
    }

    if (user.roles.includes('restaurant')) {
      for (const order of orders) {
        if (order.restaurantId === returnedUser.restaurantId) {
          filteredOrder.add(order);
        }
      }
    }

    if (user.roles.includes('courier')) {
      for (const order of orders) {
        if (order.courierId === returnedUser.userId) {
          filteredOrder.add(order);
        }
      }
    }

    if (user.roles.includes('customer')) {
      for (const order of orders) {
        if (order.customerId === returnedUser.userId) {
          filteredOrder.add(order);
        }
      }
    }
    return [...filteredOrder];
  }
}
