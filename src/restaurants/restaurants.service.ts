import { Inject, Injectable } from '@nestjs/common';
import { RESTAURANTS_REPOSITORY } from './restaurants.token.js';
import type { Restaurant, RestaurantsRepository } from './restaurants.types.js';
import { CreateRestaurantDto } from './dto/create-restaurant.dto.js';
import { AuthUser } from '../common/types/authenticated-user.types.js';
import { UnauthorizedActionError } from '../common/errors/unauthorized-action.error.js';
import { RestaurantNotFoundError } from './restaurants.error.js';
import { UsersService } from '../users/users.service.js';
import { UserNotFoundError } from '../users/users.error.js';
import { RestaurantPolicy } from '../common/policies/restaurant.policy.js';
import { fileTypeFromBuffer } from 'file-type';
import { FileTypeNotAllowedError } from '../common/errors/file-type-not-allowed.error.js';
import { ImagesService } from '../images/images.service.js';
import { randomUUID } from 'node:crypto';
import type { StorageService } from '../common/storage/storage.types.js';
import { STORAGE_SERVICE } from '../common/storage/storage.token.js';

@Injectable()
export class RestaurantsService {
  constructor(
    @Inject(RESTAURANTS_REPOSITORY)
    private readonly repository: RestaurantsRepository,
    private readonly users: UsersService,
    private readonly policy: RestaurantPolicy,
    private readonly images: ImagesService,
    @Inject(STORAGE_SERVICE) private readonly storage: StorageService,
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

  async setImage(
    restaurantId: number,
    file: Express.Multer.File,
    authUser: AuthUser,
  ) {
    const restaurant = await this.findById(restaurantId);
    const user = await this.users.findById(authUser.userId);
    if (!user) {
      throw new UserNotFoundError(authUser.userId);
    }

    if (!this.policy.can(user, 'manage', restaurant)) {
      throw new RestaurantNotFoundError(restaurantId);
    }

    const detected = await fileTypeFromBuffer(file.buffer);
    if (
      !detected ||
      !['image/jpeg', 'image/png', 'image/webp'].includes(detected.mime)
    ) {
      throw new FileTypeNotAllowedError(
        'Only JPEG, PNG and WebP images are accepted',
      );
    }

    const full = await this.images.transform(file);
    const key = `restaurants/${randomUUID()}.webp`;
    await this.storage.put(key, full);
    try {
      const previous = restaurant.imageKey;
      await this.repository.update({ ...restaurant, imageKey: key });
      if (previous) {
        await this.storage.delete(previous);
      }
    } catch (error) {
      await this.storage.delete(key);
      throw error;
    }

    return {
      restaurantId: restaurantId,
      originalName: file.originalname,
      mimeType: 'image/webp',
      sizeBytes: full.length,
    };
  }
}
