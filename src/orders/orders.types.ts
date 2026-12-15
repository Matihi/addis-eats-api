import { Area } from '../restaurants/restaurants.types.js';

export const ORDERS_STATUSES = [
  'PENDING',
  'PREPARING',
  'READY',
  'ON_THE_WAY',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDERS_STATUSES)[number];

export interface Order {
  readonly orderId: number;
  customerId: number;
  restaurantId: number;
  area: Area;
  status: OrderStatus;
  totalSantim: number;
  courierId?: number;
}
