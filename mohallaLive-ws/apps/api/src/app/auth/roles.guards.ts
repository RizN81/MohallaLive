import { Role } from '@mohalla-live-ws/shared-types';
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './auth.decorator';

const RANK: Record<Role, number> = {
  [Role.Guest]: 0, [Role.Citizen]: 1, [Role.VerifiedReporter]: 2, [Role.Moderator]: 3, [Role.Admin]: 4,
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!required?.length) return true;
    const role: Role = ctx.switchToHttp().getRequest().user?.role ?? Role.Guest;
    if (required.some(r => RANK[role] >= RANK[r])) return true;
    throw new ForbiddenException('Insufficient role');
  }
}