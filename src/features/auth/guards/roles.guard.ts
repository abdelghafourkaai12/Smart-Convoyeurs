import {
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const requiredRoles = this.reflector.getAllAndOverride(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    if (!request.user) {
      throw new ForbiddenException('Utilisateur non authentifié');
    }
    if (!requiredRoles.includes(request.user.role)) {
      throw new ForbiddenException(
        `Accès refusé : rôle '${request.user.role}' non autorisé`,
      );
    }
    return true;
  }
}
