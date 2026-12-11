import { Role } from './roles.types.js';

export type AuthUser = {
  userId: number;
  email: string;
  roles: Role[];
};
