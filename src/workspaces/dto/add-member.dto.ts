import { IsEmail, IsIn, IsNotEmpty, IsOptional, MaxLength, MinLength } from "class-validator";
import { WorkspaceRole } from "../enums/workspace-role.enum.js";

export class AddMemberDto{
  @IsEmail()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(254)
  email: string;

  @IsIn([
    WorkspaceRole.ADMIN,
    WorkspaceRole.MEMBER,
    WorkspaceRole.VIEWER,
  ])
  @IsOptional()
  role?: WorkspaceRole
}