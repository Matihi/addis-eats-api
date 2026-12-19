import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TimingInterceptor } from './common/interceptors/timing.interceptor.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';
import { DishesModule } from './dishes/dishes.module.js';
import { RolesGuard } from './common/guards/roles.guards.js';
import { OrdersModule } from './orders/orders.module.js';
import { OrderPolicyGuard } from './common/guards/order-policy.guard.js';
import { ImagesModule } from './images/images.module.js';
import { RestaurantPolicyGuard } from './common/guards/restaurant-policy.guard.js';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      { name: 'default', ttl: 60_000, limit: 300 },
      { name: 'strict', ttl: 900_000, limit: 5 },
    ]),
    EventEmitterModule.forRoot(),
    UsersModule,
    AuthModule,
    RestaurantsModule,
    DishesModule,
    OrdersModule,
    ImagesModule,
  ],
  controllers: [],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: OrderPolicyGuard },
    { provide: APP_GUARD, useClass: RestaurantPolicyGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('{*path}');
  }
}
