import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsString, Length, MinLength } from 'class-validator';

@InputType()
export class ResetPasswordInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @Length(6, 6, { message: "OTP 6 ta raqam bo'lishi kerak" })
  otp: string;

  @Field()
  @IsString()
  @MinLength(8, { message: "Yangi parol kamida 8 ta belgidan iborat bo'lishi shart" })
  newPassword: string;
}