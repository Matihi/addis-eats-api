import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { DishesService } from './dishes.service.js';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator.js';
import { Dish } from './dishes.types.js';
import { CreateDishDto } from './dto/create-dish.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/types/authenticated-user.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@SkipThrottle({ strict: true })
@Controller('dishes')
export class DishesController {
  constructor(private readonly dishes: DishesService) {}

  @Public()
  @Get()
  async findAll(): Promise<Dish[]> {
    return this.dishes.findAll();
  }

  @Public()
  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<Dish> {
    return this.dishes.findById(id);
  }

  @Post()
  @Roles('staff', 'restaurant')
  async create(@Body() dto: CreateDishDto, @CurrentUser() user: AuthUser) {
    return this.dishes.create(dto, user);
  }
}
