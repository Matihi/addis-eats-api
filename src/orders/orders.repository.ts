import { Injectable } from '@nestjs/common';
import { Order, OrdersRepository } from './orders.types.js';

@Injectable()
export class InMemoryOrdersRepository implements OrdersRepository {
  private readonly orders = new Map<number, Order>();
  private nextId = 1;

  async findAll(): Promise<Order[]> {
    return [...this.orders.values()];
  }

  async findById(orderId: number): Promise<Order | undefined> {
    return this.orders.get(orderId);
  }

  async save(orderData: Omit<Order, 'orderId'>): Promise<Order> {
    const orderId = this.nextId++;
    const order: Order = {
      orderId,
      ...orderData,
    };

    this.orders.set(orderId, order);
    return order;
  }

  async update(order: Order): Promise<Order | undefined> {
    if (!this.orders.has(order.orderId)) {
      return undefined;
    }
    this.orders.set(order.orderId, order);
    return order;
  }
}
