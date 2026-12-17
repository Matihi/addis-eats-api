import { Module } from '@nestjs/common';
import { ImagesService } from './images.service.js';

@Module({
  providers: [ImagesService]
})
export class ImagesModule {}
