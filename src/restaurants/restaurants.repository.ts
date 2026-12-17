import { Injectable } from '@nestjs/common';
import { Restaurant, RestaurantsRepository } from './restaurants.types.js';
import { RESTAURANTS_SEED } from './restaurants.seed.js';

@Injectable()
export class InMemoryRestaurantsRepository implements RestaurantsRepository {
  private readonly restaurants = new Map<number, Restaurant>(
    RESTAURANTS_SEED.map((restaurant) => [restaurant.restaurantId, restaurant]),
  );

  private nextId = 5;

  async findAll(): Promise<Restaurant[]> {
    return [...this.restaurants.values()];
  }

  async findById(restaurantId: number): Promise<Restaurant | undefined> {
    return this.restaurants.get(restaurantId);
  }

  async save(
    restaurantData: Omit<Restaurant, 'restaurantId'>,
  ): Promise<Restaurant> {
    const restaurantId = this.nextId++;

    const restaurant: Restaurant = {
      restaurantId,
      ...restaurantData,
    };

    this.restaurants.set(restaurantId, restaurant);
    return restaurant;
  }

  async update(restaurant: Restaurant): Promise<Restaurant | undefined> {
    if (!this.restaurants.has(restaurant.restaurantId)) {
      return undefined;
    }
    this.restaurants.set(restaurant.restaurantId, restaurant);
    return restaurant;
  }
}
