import { IsIn, IsInt, Validate } from 'class-validator';
import { AREAS } from '../../restaurants/restaurants.types.js';
import type { Area } from '../../restaurants/restaurants.types.js';
import { IsSantimConstraint } from '../validators/is-santim.validator.js';

export class CreateOrderDto {
  @IsInt()
  restaurantId!: number;

  @IsIn(AREAS)
  area!: Area;

  @Validate(IsSantimConstraint)
  totalSantim!: number;
}
