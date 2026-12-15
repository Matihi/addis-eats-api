import { Controller, Get } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import type { AuthUser } from '../common/types/authenticated-user.types.js';
import { Order } from './orders.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { SkipThrottle } from '@nestjs/throttler';

@SkipThrottle({ strict: true })
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @Roles('staff', 'restaurant', 'courier', 'customer')
  async findAll(@CurrentUser() user: AuthUser): Promise<Order[]> {
    return this.orders.findAll(user);
  }
}
