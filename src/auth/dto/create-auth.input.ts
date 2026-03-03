import { InputType, ObjectType, Field } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

@InputType({ description: 'Foydalanuvchini ro‘yxatdan o‘tkazish ma’lumotlari' })
export class CreateAuthInput {
  
  @Field(() => String, { defaultValue: 'username1111', description: 'Foydalanuvchi nomi' })
  @IsString({ message: "Username string formatida bo'lishi kerak" })
  @IsNotEmpty()
  username: string;

  @Field(() => String, { defaultValue: 'email1111@gmail.com', description: 'Elektron pochta manzili' })
  @IsEmail({}, { message: "Email noto'g'ri formatda" })
  email: string;

  @Field(() => String, { defaultValue: '1111111', description: 'Foydalanuvchi paroli' })
  @IsString()
  @MinLength(6, { message: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" })
  password: string;
}


@ObjectType() 
export class RegisterResponse {
  @Field(() => String, { description: 'Muvaffaqiyatli xabar' })
  message: string;

}

