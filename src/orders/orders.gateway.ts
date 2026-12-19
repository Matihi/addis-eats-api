import { Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { WatchOrderDto } from './dto/watch-order.dto.js';
import { WsAuthService } from '../auth/ws-auth.service.js';
import { OrdersService } from './orders.service.js';
import { OrderPolicy } from '../common/policies/order.policy.js';
import { AuthUser } from '../common/types/authenticated-user.types.js';
import { Order } from './orders.types.js';
import { OrderNotFoundError } from './orders.error.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/users.types.js';
import { OnEvent } from '@nestjs/event-emitter';
import { ORDER_EVENTS, type OrderStatusEvent } from '../shared/events.js';

@WebSocketGateway({
  namespace: '/orders',
  cors: { origin: process.env.WEB_ORIGIN, credentials: true },
})
export class OrdersGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  constructor(
    private readonly wsAuth: WsAuthService,
    private readonly orders: OrdersService,
    private readonly orderPolicy: OrderPolicy,
    private readonly users: UsersService,
  ) {}

  @WebSocketServer() private readonly server!: Server;
  private readonly logger = new Logger(OrdersGateway.name);

  afterInit(server: Server) {
    server.use(async (client, next) => {
      try {
        const authUser = await this.wsAuth.fromHandShake(client);

        if (!authUser) {
          return next(new Error('Unauthorized'));
        }

        client.data.user = authUser;
        next();
      } catch (error) {
        next(new Error('Unauthorized'));
      }
    });
  }

  async handleConnection(client: Socket) {
    const user: AuthUser = client.data.user;
    client.join(`user:${user.userId}`);
    this.logger.log(`connected ${client.id}`);
  }

  async handleDisconnect(client: Socket) {
    this.logger.log(`disconnected ${client.id}`);
  }

  @SubscribeMessage('watchOrder')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  async watchOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: WatchOrderDto,
  ) {
    const authUser: AuthUser = client.data.user;
    if (!authUser) {
      throw new WsException('Unauthorized');
    }

    let order: Order;
    try {
      order = await this.orders.findById(body.orderId, authUser);
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        throw new WsException(`Order with id ${body.orderId} was not found`);
      }
      throw error;
    }

    let user: User | undefined;
    try {
      user = await this.users.findById(authUser.userId);
      if (!user) {
        throw new WsException('Unauthorized');
      }
    } catch (error) {
      throw error;
    }

    if (!this.orderPolicy.can(user, 'read', order)) {
      throw new WsException(`Order with id ${body.orderId} was not found`);
    }

    await client.join(`order:${order.orderId}`);
    return { event: 'watching', data: { orderId: order.orderId } };
  }

  @OnEvent(ORDER_EVENTS.status)
  handleOrderChangedEvent(payload: OrderStatusEvent): void {
    this.server
      .to(`order:${payload.orderId}`)
      .emit(ORDER_EVENTS.status, payload);
  }

  @SubscribeMessage('unwatchOrder')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  async unwatchOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: WatchOrderDto,
  ) {
    await client.leave(`order:${body.orderId}`);
    return { event: 'unwatched', data: { orderId: body.orderId } };
  }
}
