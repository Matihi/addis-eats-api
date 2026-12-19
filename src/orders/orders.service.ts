import { Inject, Injectable } from '@nestjs/common';
import { ORDERS_REPOSITORY } from './orders.token.js';
import type { Order, OrdersRepository } from './orders.types.js';
import { AuthUser } from '../common/types/authenticated-user.types.js';
import { UsersService } from '../users/users.service.js';
import { UserNotFoundError } from '../users/users.error.js';
import {
  CourierIdNotSuppliedError,
  OrderNotFoundError,
} from './orders.error.js';
import { OrderPolicy } from '../common/policies/order.policy.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UnauthorizedActionError } from '../common/errors/unauthorized-action.error.js';
import { RestaurantsService } from '../restaurants/restaurants.service.js';
import {
  RestaurantClosedError,
  RestaurantNotFoundError,
} from '../restaurants/restaurants.error.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { OrderStatusTransitionPolicy } from '../common/policies/order-status-transition.policy.js';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ORDER_EVENTS, OrderStatusEvent } from '../shared/events.js';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(ORDERS_REPOSITORY) private readonly orders: OrdersRepository,
    private readonly users: UsersService,
    private readonly policy: OrderPolicy,
    private readonly restaurants: RestaurantsService,
    private readonly statusTransitionPolicy: OrderStatusTransitionPolicy,
    private readonly eventEmitter: EventEmitter2,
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

  async findById(orderId: number, authUser: AuthUser): Promise<Order> {
    const order = await this.orders.findById(orderId);
    if (!order) {
      throw new OrderNotFoundError(orderId);
    }
    const user = await this.users.findById(authUser.userId);
    if (!user) {
      throw new UserNotFoundError(authUser.userId);
    }

    if (!this.policy.can(user, 'read', order)) {
      throw new OrderNotFoundError(orderId);
    }
    return order;
  }

  async create(dto: CreateOrderDto, authUser: AuthUser): Promise<Order> {
    if (!authUser.roles.includes('customer')) {
      throw new UnauthorizedActionError('Forbidden action');
    }
    const restaurant = await this.restaurants.findById(dto.restaurantId);
    if (!restaurant) {
      throw new RestaurantNotFoundError(dto.restaurantId);
    }
    if (!restaurant.isOpen) {
      throw new RestaurantClosedError(dto.restaurantId);
    }
    const orderToBeCreated: Omit<Order, 'orderId'> = {
      ...dto,
      customerId: authUser.userId,
      status: 'PENDING',
    };
    return this.orders.save(orderToBeCreated);
  }

  async cancel(orderId: number, authUser: AuthUser): Promise<void> {
    const order = await this.findById(orderId, authUser);
    const user = await this.users.findById(authUser.userId);
    if (!user) {
      throw new UserNotFoundError(authUser.userId);
    }
    if (!this.policy.can(user, 'cancel', order)) {
      throw new OrderNotFoundError(orderId);
    }

    order.status = 'CANCELLED';
    const updated = await this.orders.update(order);
    if (!updated) {
      throw new OrderNotFoundError(orderId);
    }
    const message: OrderStatusEvent = {
      orderId: order.orderId,
      status: order.status,
      at: new Date().toISOString(),
    };
    this.eventEmitter.emit(ORDER_EVENTS.status, message);
  }

  async updateStatus(
    orderId: number,
    dto: UpdateOrderStatusDto,
    authUser: AuthUser,
  ): Promise<Order> {
    const order = await this.findById(orderId, authUser);
    const user = await this.users.findById(authUser.userId);
    if (!user) {
      throw new UserNotFoundError(authUser.userId);
    }
    if (!this.statusTransitionPolicy.canUpdateTo(user, order, dto.status)) {
      throw new OrderNotFoundError(orderId);
    }
    if (
      user.roles.includes('staff') &&
      order.status === 'READY' &&
      dto.status === 'READY'
    ) {
      if (!dto.courierId) {
        throw new CourierIdNotSuppliedError();
      }
      const courier = await this.users.findById(dto.courierId);
      if (!courier) {
        throw new UserNotFoundError(dto.courierId);
      }
      if (courier.roles.includes('courier')) {
        order.courierId = dto.courierId;
      } else {
        throw new UnauthorizedActionError(
          'Attempting to assign an order to a user with insufficient roles',
        );
      }
    }
    order.status = dto.status;
    const updated = await this.orders.update(order);
    if (!updated) {
      throw new OrderNotFoundError(orderId);
    }

    const message: OrderStatusEvent = {
      orderId: updated.orderId,
      status: updated.status,
      at: new Date().toISOString(),
    };
    this.eventEmitter.emit(ORDER_EVENTS.status, message);
    return updated;
  }
}
