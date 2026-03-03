
import { InputType, Field, ObjectType } from '@nestjs/graphql'; 
import { IsEmail, IsString, MinLength } from 'class-validator';

@InputType() 
export class LoginAuthInput { 
  @Field(() => String, { description: 'Foydalanuvchi emaili' })
  @IsEmail({}, { message: 'Email noto‘g‘ri formatda' })
  @IsString()
  email: string;

  @Field(() => String, { description: 'Foydalanuvchi paroli' })
  @IsString()
  @MinLength(6, { message: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak' })
  password: string;
}

@ObjectType() 
export class LoginResponse {
  @Field(() => String, { description: 'Muvaffaqiyatli xabar' })
  message: string;

}