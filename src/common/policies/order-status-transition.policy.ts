import { Injectable } from '@nestjs/common';
import { User } from '../../users/users.types.js';
import { Order, OrderStatus } from '../../orders/orders.types.js';

@Injectable()
export class OrderStatusTransitionPolicy {
  canUpdateTo(user: User, order: Order, nextStatus: OrderStatus): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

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
  }
}
