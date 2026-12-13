import { IsBoolean, IsIn, IsOptional, IsString, Length } from 'class-validator';
import { AREAS } from '../restaurants.types.js';
import type { Area } from '../restaurants.types.js';

export class CreateRestaurantDto {
  @IsString()
  @Length(2, 80)
  name!: string;

  @IsIn(AREAS)
  area!: Area;

  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;
}
