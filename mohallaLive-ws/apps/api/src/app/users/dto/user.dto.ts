import { Role } from '@mohalla-live-ws/shared-types';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export class SetRoleDto {
  @IsEnum(Role) role: Role;
}

export class UpdateProfileDto {
  @IsOptional() @IsString() @MaxLength(80) name?: string;
  @IsOptional() @IsString() @MaxLength(60) ward_id?: string;
}