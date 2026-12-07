import { MongooseModule } from "@nestjs/mongoose";
import { UsersService } from "./dto/users.service";
/*
https://docs.nestjs.com/modules
*/

import { Module } from "@nestjs/common";
import { AdminUsersController } from "./admin-users.controller";
import { User, UserSchema } from "./schemas/user.schema";

@Module({
   imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
  controllers: [AdminUsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
