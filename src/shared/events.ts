import { OrderStatus } from '../orders/orders.types.js';

export interface OrderStatusEvent {
  orderId: number;
  status: OrderStatus;
  at: string;
}

export const ORDER_EVENTS = {
  status: 'order.status',
} as const;
