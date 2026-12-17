export const AREAS = ['Bole', 'Kazanchis', 'Piassa', 'Megenagna'] as const;
export type Area = (typeof AREAS)[number];

export interface Restaurant {
  readonly restaurantId: number;
  name: string;
  area: Area;
  isOpen: boolean;
  imageKey?: string;
}

export interface RestaurantsRepository {
  findAll(): Promise<Restaurant[]>;
  findById(restaurantId: number): Promise<Restaurant | undefined>;
  save(restaurantData: Omit<Restaurant, 'restaurantId'>): Promise<Restaurant>;
  update(restaurant: Restaurant): Promise<Restaurant | undefined>;
}
