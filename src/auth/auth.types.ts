import { Role } from '../common/types/roles.types.js';

export type JwtPayload = {
  sub: number;
  email: string;
  roles: Role[];
};
