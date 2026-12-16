import { IsIn, IsInt, IsOptional } from 'class-validator';
import { ORDERS_STATUSES } from '../orders.types.js';
import type { OrderStatus } from '../orders.types.js';

export class UpdateOrderStatusDto {
  @IsIn(ORDERS_STATUSES)
  status!: OrderStatus;

  @IsOptional()
  @IsInt()
  courierId?: number;
}
