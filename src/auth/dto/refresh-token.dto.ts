import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class RefreshTokenDto{
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  refresh_token: string;
}