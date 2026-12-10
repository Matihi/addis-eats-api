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
