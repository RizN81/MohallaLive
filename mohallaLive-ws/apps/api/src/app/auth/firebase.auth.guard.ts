/*
https://docs.nestjs.com/guards#guards
*/

import { Role } from '@mohalla-live-ws/shared-types';
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { UsersService } from '../users/dto/users.service';
import { IS_PUBLIC } from './auth.decorator';
import { FirebaseService } from './firebase.service';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly firebase: FirebaseService,
    private readonly users: UsersService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    const header: string | undefined = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token) {
      if (isPublic) { req.user = { role: Role.Guest }; return true; }
      throw new UnauthorizedException('Missing token');
    }
    try {
      const decoded = await this.firebase.verify(token);
      const user = await this.users.findOrCreateByFirebase(decoded);
      req.user = { userId: String(user!._id), firebaseUid: decoded.uid, role: user!.role };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}