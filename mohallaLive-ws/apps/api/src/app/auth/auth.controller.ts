import { Body, Controller, Get, Patch } from "@nestjs/common";
import { UpdateProfileDto } from "../users/dto/user.dto";
import { UsersService } from "../users/dto/users.service";
import { CurrentUser } from "./auth.decorator";

@Controller('auth')
export class AuthController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  me(@CurrentUser() u: { userId: string }) { return this.users.findById(u.userId); }

  @Patch('profile')
  profile(@CurrentUser() u: { userId: string }, @Body() dto: UpdateProfileDto) {
    return this.users.updateProfile(u.userId, dto);
  }
}