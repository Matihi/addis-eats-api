import { Injectable } from '@nestjs/common';
import { User } from '../../users/users.types.js';
import { Order, OrderStatus } from '../../orders/orders.types.js';

export type OrderAction = 'read' | 'cancel' | 'updateStatus';

@Injectable()
export class OrderPolicy {
  can(
    user: User,
    action: OrderAction,
    order: Order,
    nextStatus?: OrderStatus,
  ): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    switch (action) {
      case 'read':
        return (
          order.customerId === user.userId ||
          order.courierId === user.userId ||
          (user.roles.includes('restaurant') &&
            order.restaurantId === user.restaurantId)
        );

      case 'cancel':
        return (
          (order.customerId === user.userId && order.status === 'PENDING') ||
          (user.roles.includes('restaurant') &&
            user.restaurantId !== undefined &&
            order.restaurantId === user.restaurantId &&
            order.status === 'PENDING')
        );

      case 'updateStatus':
        return (
          (user.roles.includes('restaurant') &&
            user.restaurantId !== undefined &&
            order.restaurantId === user.restaurantId &&
            ((order.status === 'PENDING' && nextStatus === 'PREPARING') ||
              (order.status === 'PREPARING' && nextStatus === 'READY'))) ||
          (user.roles.includes('courier') &&
            order.courierId === user.userId &&
            ((order.status === 'READY' && nextStatus === 'ON_THE_WAY') ||
              (order.status === 'ON_THE_WAY' && nextStatus === 'DELIVERED')))
        );

      default: {
        const unreachable: never = action;
        return unreachable;
      }
    }
  }
}
