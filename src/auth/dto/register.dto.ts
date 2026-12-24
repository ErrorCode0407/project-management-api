import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class RegisterDto{
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(40)
  username: string;

  @IsEmail()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(254)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}