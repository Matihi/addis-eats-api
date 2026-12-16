import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import type { AuthUser } from '../common/types/authenticated-user.types.js';
import { Order } from './orders.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { SkipThrottle } from '@nestjs/throttler';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { CheckOrderPolicy } from '../common/decorators/check-order-policy.decorator.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';

@SkipThrottle({ strict: true })
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @Roles('staff', 'restaurant', 'courier', 'customer')
  async findAll(@CurrentUser() user: AuthUser): Promise<Order[]> {
    return this.orders.findAll(user);
  }

  @Get(':id')
  @Roles('staff', 'restaurant', 'courier', 'customer')
  @CheckOrderPolicy('read')
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ): Promise<Order> {
    return this.orders.findById(id, user);
  }

  @Post()
  @Roles('customer')
  async create(
    @Body() dto: CreateOrderDto,
    @CurrentUser() user: AuthUser,
  ): Promise<Order> {
    return this.orders.create(dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles('staff', 'customer', 'restaurant')
  @CheckOrderPolicy('cancel')
  async delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ): Promise<void> {
    return this.orders.cancel(id, user);
  }

  @Patch(':id')
  @Roles('staff', 'restaurant', 'courier')
  @CheckOrderPolicy('updateStatus')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.updateStatus(id, dto, user);
  }
}
