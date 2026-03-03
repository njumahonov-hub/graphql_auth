import { InputType, Field, ObjectType } from '@nestjs/graphql';
import { IsEmail } from 'class-validator';

@InputType()
export class ForgotPasswordInput {
  @Field()
  @IsEmail({}, { message: "To'g'ri email kiriting" })
  email: string;
}

@ObjectType()
export class ForgotPasswordResponse {
  @Field()
  message: string;
}