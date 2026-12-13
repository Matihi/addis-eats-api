import { Inject, Injectable } from '@nestjs/common';
import { RESTAURANTS_REPOSITORY } from './restaurants.token.js';
import type { Restaurant, RestaurantsRepository } from './restaurants.types.js';
import { CreateRestaurantDto } from './dto/create-restaurant.dto.js';
import { AuthUser } from '../common/types/authenticated-user.types.js';
import { UnauthorizedActionError } from '../common/errors/unauthorized-action.error.js';
import { RestaurantNotFoundError } from './restaurants.error.js';

@Injectable()
export class RestaurantsService {
  constructor(
    @Inject(RESTAURANTS_REPOSITORY)
    private readonly repository: RestaurantsRepository,
  ) {}

  async findAll(): Promise<Restaurant[]> {
    return this.repository.findAll();
  }

  async findById(restaurantId: number): Promise<Restaurant> {
    const restaurant = await this.repository.findById(restaurantId);
    if (!restaurant) {
      throw new RestaurantNotFoundError(restaurantId);
    }
    return restaurant;
  }

  async create(dto: CreateRestaurantDto, user: AuthUser): Promise<Restaurant> {
    if (!user || !user?.roles?.includes('staff')) {
      throw new UnauthorizedActionError('Insufficient role');
    }

    return this.repository.save({ ...dto, isOpen: dto.isOpen ?? false });
  }
}
