import { Role } from '../common/types/roles.types.js';

export interface User {
  readonly userId: number;
  name: string;
  email: string;
  passwordHash: string;
  roles: Role[];
  refreshHash: string | null;
  restaurantId?: number;
}

export interface UsersRepository {
  findByEmail(email: string): Promise<User | undefined>;
  findById(userId: number): Promise<User | undefined>;
  save(UserData: Omit<User, 'userId'>): Promise<User>;
  setRefreshHash(userId: number, hash: string | null): Promise<void>;
}
