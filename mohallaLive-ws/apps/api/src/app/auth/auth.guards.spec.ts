import { Role } from '@mohalla-live-ws/shared-types';
import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FirebaseAuthGuard } from './firebase.auth.guard';
import { RolesGuard } from './roles.guards';

const ctx = (headers: Record<string, string>, meta: Record<string, unknown>) => {
  const req: any = { headers };
  const reflector = { getAllAndOverride: (k: string) => meta[k] } as unknown as Reflector;
  const exec = {
    switchToHttp: () => ({ getRequest: () => req }),
    getHandler: () => null, getClass: () => null,
  } as unknown as ExecutionContext;
  return { req, reflector, exec };
};

describe('FirebaseAuthGuard', () => {
  const firebase = { verify: jest.fn(async (t: string) => { if (t === 'bad') throw new Error(); return { uid: t }; }) };
  const users = { findOrCreateByFirebase: jest.fn(async (d: any) => ({ _id: 'id-' + d.uid, role: d.uid === 'mod' ? Role.Moderator : Role.Citizen })) };

  it('401 without token on protected route', async () => {
    const { reflector, exec } = ctx({}, {});
    await expect(new FirebaseAuthGuard(reflector, firebase as any, users as any).canActivate(exec)).rejects.toThrow(UnauthorizedException);
  });
  it('guest on public route without token', async () => {
    const { req, reflector, exec } = ctx({}, { isPublic: true });
    await new FirebaseAuthGuard(reflector, firebase as any, users as any).canActivate(exec);
    expect(req.user.role).toBe(Role.Guest);
  });
  it('401 on invalid token even for public route', async () => {
    const { reflector, exec } = ctx({ authorization: 'Bearer bad' }, { isPublic: true });
    await expect(new FirebaseAuthGuard(reflector, firebase as any, users as any).canActivate(exec)).rejects.toThrow(UnauthorizedException);
  });
  it('attaches role from the database', async () => {
    const { req, reflector, exec } = ctx({ authorization: 'Bearer mod' }, {});
    await new FirebaseAuthGuard(reflector, firebase as any, users as any).canActivate(exec);
    expect(req.user.role).toBe(Role.Moderator);
  });
});

describe('RolesGuard', () => {
  const run = (role: Role, required: Role[]) => {
    const { req, reflector, exec } = ctx({}, { roles: required });
    req.user = { role };
    return new RolesGuard(reflector).canActivate(exec);
  };
  it('403 for citizen on moderator route', () => expect(() => run(Role.Citizen, [Role.Moderator])).toThrow(ForbiddenException));
  it('allows moderator and admin', () => {
    expect(run(Role.Moderator, [Role.Moderator])).toBe(true);
    expect(run(Role.Admin, [Role.Moderator])).toBe(true);
  });
});