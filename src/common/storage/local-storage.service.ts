import { Injectable, Logger } from '@nestjs/common';
import { StorageService } from './storage.types.js';
import { ConfigService } from '@nestjs/config';
import { dirname, resolve, sep } from 'node:path';
import { mkdir, unlink, writeFile } from 'node:fs/promises';

@Injectable()
export class LocalStorageService implements StorageService {
  private readonly logger = new Logger(LocalStorageService.name);
  private readonly root: string;
  constructor(private readonly config: ConfigService) {
    this.root = resolve(this.config.getOrThrow('UPLOAD_DIR'));
  }

  async put(key: string, body: Buffer): Promise<void> {
    const full = resolve(this.root, key);
    if (!full.startsWith(this.root + sep)) {
      throw new Error('path escape');
    }
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, body);
  }

  async delete(key: string): Promise<void> {
    const full = resolve(this.root, key);
    if (!full.startsWith(this.root + sep)) {
      throw new Error('path escape');
    }
    try {
      await unlink(full);
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        this.logger.log('File does not exist');
        return;
      }
      throw error;
    }
  }

  urlFor(key: string): string {
    return `/static/${key}`;
  }
}
