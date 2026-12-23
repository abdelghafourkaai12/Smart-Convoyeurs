import type { Role } from '@prisma/client';
export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: Role;
}
export interface JwtPayload {
  sub: number;
  email: string;
  name: string;
  role: Role;
}
