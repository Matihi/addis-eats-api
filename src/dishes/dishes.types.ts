export interface Dish {
  readonly dishId: number;
  restaurantId: number;
  name: string;
  priceSantim: number;
}

export interface DishesRepository {
  findAll(): Promise<Dish[]>;
  findById(dishId: number): Promise<Dish | undefined>;
  save(dishData: Omit<Dish, 'dishId'>): Promise<Dish>;
}
