import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { RestaurantsService } from './restaurants.service.js';
import { SkipThrottle } from '@nestjs/throttler';
import { Restaurant } from './restaurants.types.js';
import { Public } from '../common/decorators/public.decorator.js';
import { CreateRestaurantDto } from './dto/create-restaurant.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/types/authenticated-user.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@SkipThrottle({ strict: true })
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurants: RestaurantsService) {}

  @Public()
  @Get()
  async findAll(): Promise<Restaurant[]> {
    return this.restaurants.findAll();
  }

  @Public()
  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<Restaurant> {
    return this.restaurants.findById(id);
  }

  @Post()
  @Roles('staff', 'restaurant')
  async create(
    @Body() dto: CreateRestaurantDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.restaurants.create(dto, user);
  }
}
