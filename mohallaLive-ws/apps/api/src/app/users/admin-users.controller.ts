import { Role } from "@mohalla-live-ws/shared-types";
import { Body, Controller, Param, Patch } from "@nestjs/common";
import { Roles } from "../auth/auth.decorator";
import { SetRoleDto } from "./dto/user.dto";
import { UsersService } from "./dto/users.service";

@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly users: UsersService) {}

  @Roles(Role.Admin)
  @Patch(':id/role')
  setRole(@Param('id') id: string, @Body() dto: SetRoleDto) {
    return this.users.setRole(id, dto.role);
  }
}