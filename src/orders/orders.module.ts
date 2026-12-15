import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { ORDERS_REPOSITORY } from './orders.token.js';
import { InMemoryOrdersRepository } from './orders.repository.js';

@Module({
  controllers: [OrdersController],
  providers: [
    OrdersService,
    { provide: ORDERS_REPOSITORY, useClass: InMemoryOrdersRepository },
  ],
})
export class OrdersModule {}
