import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { WorkspaceRole } from "../enums/workspace-role.enum.js";

export class AddMemberDto{
  @IsEmail()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(254)
  email: string;

  @IsEnum(WorkspaceRole)
  @IsOptional()
  role?: WorkspaceRole
}