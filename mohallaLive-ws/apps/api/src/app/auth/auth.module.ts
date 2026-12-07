/*
https://docs.nestjs.com/modules
*/

import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { UsersModule } from "../users/users.module";
import { AuthController } from "./auth.controller";
import { FirebaseAuthGuard } from "./firebase.auth.guard";
import { FirebaseService } from "./firebase.service";
import { RolesGuard } from "./roles.guards";

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    FirebaseService,
    { provide: APP_GUARD, useClass: FirebaseAuthGuard },   // runs first
    { provide: APP_GUARD, useClass: RolesGuard },          // then roles
  ],
  exports: [FirebaseService],
})
export class AuthModule {}
