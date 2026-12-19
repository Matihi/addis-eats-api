import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { ORDERS_REPOSITORY } from './orders.token.js';
import { InMemoryOrdersRepository } from './orders.repository.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';
import { UsersModule } from '../users/users.module.js';
import { OrderPolicy } from '../common/policies/order.policy.js';
import { OrderStatusTransitionPolicy } from '../common/policies/order-status-transition.policy.js';
import { AuthModule } from '../auth/auth.module.js';
import { OrdersGateway } from './orders.gateway.js';

@Module({
  imports: [RestaurantsModule, UsersModule, AuthModule],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    { provide: ORDERS_REPOSITORY, useClass: InMemoryOrdersRepository },
    OrderPolicy,
    OrderStatusTransitionPolicy,
    OrdersGateway,
  ],
  exports: [OrdersService, OrderPolicy],
})
export class OrdersModule {}
