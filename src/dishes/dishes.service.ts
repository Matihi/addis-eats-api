import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { DISHES_REPOSITORY } from './dishes.token.js';
import type { Dish, DishesRepository } from './dishes.types.js';
import { DishNotFoundError } from './dishes.error.js';
import { CreateDishDto } from './dto/create-dish.dto.js';
import { AuthUser } from '../common/types/authenticated-user.types.js';
import { UnauthorizedActionError } from '../common/errors/unauthorized-action.error.js';
import { UsersService } from '../users/users.service.js';
import { RestaurantsService } from '../restaurants/restaurants.service.js';
import { RestaurantNotFoundError } from '../restaurants/restaurants.error.js';

@Injectable()
export class DishesService {
  constructor(
    @Inject(DISHES_REPOSITORY) private readonly repository: DishesRepository,
    private readonly users: UsersService,
    @Inject(forwardRef(() => RestaurantsService))
    private readonly restaurants: RestaurantsService,
  ) {}

  async findAll(): Promise<Dish[]> {
    return this.repository.findAll();
  }

  async findById(dishId: number): Promise<Dish> {
    const dish = await this.repository.findById(dishId);
    if (!dish) {
      throw new DishNotFoundError(dishId);
    }
    return dish;
  }

  async create(dto: CreateDishDto, user: AuthUser): Promise<Dish> {
    if (
      !user ||
      !(user?.roles?.includes('staff') || user?.roles?.includes('restaurant'))
    ) {
      throw new UnauthorizedActionError('Insufficient role');
    }
    if (user.roles.includes('restaurant') && !user.roles.includes('staff')) {
      const restaurantManager = await this.users.findById(user.userId);
      if (restaurantManager?.restaurantId !== dto.restaurantId) {
        throw new UnauthorizedActionError('Forbidden action.');
      }
    }

    const restaurant = await this.restaurants.findById(dto.restaurantId);
    if (!restaurant) {
      throw new RestaurantNotFoundError(dto.restaurantId);
    }
    return this.repository.save(dto);
  }
}
