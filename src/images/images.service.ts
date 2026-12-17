import { Injectable } from '@nestjs/common';
import sharp from 'sharp';

@Injectable()
export class ImagesService {
  async transform(file: Express.Multer.File) {
    return await sharp(file.buffer)
      .rotate()
      .resize(1200, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  }
}
