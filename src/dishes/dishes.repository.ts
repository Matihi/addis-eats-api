import { Injectable } from '@nestjs/common';
import { Dish, DishesRepository } from './dishes.types.js';
import { DISHES_SEED } from './dishes.seed.js';

@Injectable()
export class InMemoryDishesRepository implements DishesRepository {
  private readonly dishes = new Map<number, Dish>(
    DISHES_SEED.map((dish) => [dish.dishId, dish]),
  );

  private nextId = 9;

  async findAll(): Promise<Dish[]> {
    return [...this.dishes.values()];
  }

  async findById(dishId: number): Promise<Dish | undefined> {
    return this.dishes.get(dishId);
  }

  async save(dishData: Omit<Dish, 'dishId'>): Promise<Dish> {
    const dishId = this.nextId++;
    const dish: Dish = {
      dishId,
      ...dishData,
    };

    this.dishes.set(dishId, dish);
    return dish;
  }
}
