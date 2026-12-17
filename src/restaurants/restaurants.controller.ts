import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  HttpStatus,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { RestaurantsService } from './restaurants.service.js';
import { SkipThrottle } from '@nestjs/throttler';
import { Restaurant } from './restaurants.types.js';
import { Public } from '../common/decorators/public.decorator.js';
import { CreateRestaurantDto } from './dto/create-restaurant.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/types/authenticated-user.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { CheckRestaurantPolicy } from '../common/decorators/check-restaurant-policy.decorator.js';

@SkipThrottle({ strict: true })
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurants: RestaurantsService) {}

  @Public()
  @Get()
  async findAll(): Promise<Restaurant[]> {
    return this.restaurants.findAll();
  }

  @Public()
  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<Restaurant> {
    return this.restaurants.findById(id);
  }

  @Post()
  @Roles('staff')
  async create(
    @Body() dto: CreateRestaurantDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.restaurants.create(dto, user);
  }

  @Post(':id/image')
  @Roles('staff', 'restaurant')
  @CheckRestaurantPolicy('manage')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
        ],
        errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ) {
    return this.restaurants.setImage(id, file, user);
  }
}
