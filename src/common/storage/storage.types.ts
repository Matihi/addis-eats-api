export interface StorageService {
  put(key: string, body: Buffer): Promise<void>;
  delete(key: string): Promise<void>;
  urlFor(key: string): string;
}
