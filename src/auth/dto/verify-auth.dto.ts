import { InputType, Field, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsString, Length } from 'class-validator';

@InputType()
export class VerifyAuthInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @Length(6, 6, { message: "OTP 6 ta raqam bo'lishi kerak" })
  otp: string;
}

@ObjectType()
export class AuthResponse {
  @Field()
  access_token: string;
}