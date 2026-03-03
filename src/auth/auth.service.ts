import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateAuthInput, RegisterResponse } from './dto/create-auth.input';
import { UpdateAuthInput } from './dto/update-auth.input';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auth } from './entities/auth.entity';
import nodemailer from "nodemailer"
import { JwtService } from '@nestjs/jwt';
import bcrypt from "bcrypt"
import { AuthResponse, VerifyAuthInput } from './dto/verify-auth.dto';
import { LoginAuthInput, LoginResponse } from './dto/login-auth.input';
import { ForgotPasswordInput, ForgotPasswordResponse } from './dto/forgot-auth.input';
import { ResetPasswordInput } from './dto/reset_pas-auth.input';

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Auth) private authRepository: Repository<Auth>,
    private jwtService: JwtService,
  ) {
    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "njumahonov@gmail.com",
        pass: process.env.APP_KEY,
      },
    });
  }

  async register(createAuthInput: CreateAuthInput):Promise<RegisterResponse> {
    const { username, email, password } = createAuthInput;

    const foundeduser = await this.authRepository.findOne({
      where: { email },
    });

    if (foundeduser) throw new BadRequestException("Email already exists");

    const hashpas = await bcrypt.hash(password, 10);

    const code = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 10),
    ).join("");

    try {
      await this.transporter.sendMail({
        from: "njumahonov@gmail.com",
        to: email,
        subject: "OTP Verification",
        html: `<b>Sizning tasdiqlash kodingiz: ${code}</b>`,
      });

      const time = Date.now() + 120000; 

      const user = this.authRepository.create({
        username,
        email,
        password: hashpas,
        otp: code,
        otpTime: time,
      });

      await this.authRepository.save(user);

      return { message: "Registered successfully. Please check your email." };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
  
  async verify(verifyAuthInput: VerifyAuthInput): Promise<AuthResponse> {
  const { email, otp } = verifyAuthInput;
  
  const foundeduser = await this.authRepository.findOne({
    where: { email },
  });

  if (!foundeduser) throw new BadRequestException("User not found");

  const otpValidation = /^\d{6}$/.test(otp);
  if (!otpValidation) throw new BadRequestException("Wrong OTP format");

  const currentTime = Date.now();
  if (currentTime > Number(foundeduser.otpTime)) {
    throw new BadRequestException("OTP time expired");
  }

  if (otp !== foundeduser.otp) {
    throw new BadRequestException("Wrong OTP");
  }

  await this.authRepository.update(foundeduser.id, { 
    otp: "", 
    otpTime: 0 
  });

  const payload = { 
    id: foundeduser.id, 
    email: foundeduser.email, 
    roles: (foundeduser as any).role
  };

  const access_token = await this.jwtService.signAsync(payload);

  return { access_token };
}


async login(loginAuthInput: LoginAuthInput): Promise<LoginResponse> {
  const { email, password } = loginAuthInput;
  const foundeduser = await this.authRepository.findOne({ where: { email } });

  if (!foundeduser) throw new UnauthorizedException("Email topilmadi");

  const isPasswordValid = await bcrypt.compare(password, foundeduser.password);

  if (isPasswordValid) {
    const code = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 10),
    ).join("");

    await this.transporter.sendMail({
      from: "njumahonov@gmail.com",
      to: email,
      subject: "Kirish uchun OTP kod",
      html: `<b>Tasdiqlash kodi: ${code}</b>`,
    });

    const time = Date.now() + 120000; 

    await this.authRepository.update(foundeduser.id, { 
      otp: code, 
      otpTime: time 
    });

    return { message: "OTP yuborildi, iltimos pochtangizni tekshiring" };
  } else {
    throw new UnauthorizedException("Parol noto'g'ri");
  }
}


async forgotPassword(forgotPasswordInput: ForgotPasswordInput): Promise<ForgotPasswordResponse> {
  const { email } = forgotPasswordInput;

  
  const user = await this.authRepository.findOne({ where: { email } });
  if (!user) {
    throw new NotFoundException("Ushbu email bilan foydalanuvchi topilmadi");
  }

  const code = Array.from({ length: 6 }, () =>
    Math.floor(Math.random() * 10),
  ).join("");

  const expireTime = Date.now() + 120000;

  
  await this.authRepository.update(user.id, {
    otp: code,
    otpTime: expireTime,
  });

  try {
    await this.transporter.sendMail({
      from: "njumahonov@gmail.com",
      to: email,
      subject: "Parolni tiklash",
      html: `<h3>Parolni tiklash kodi: <b>${code}</b></h3>`,
    });

    return { message: "Parolni tiklash kodi emailingizga yuborildi" };
  } catch (error) {
    throw new InternalServerErrorException("Email yuborishda xatolik yuz berdi");
  }
}
async resetPassword(resetPasswordInput: ResetPasswordInput): Promise<ForgotPasswordResponse> {
  const { email, otp, newPassword } = resetPasswordInput;

  const user = await this.authRepository.findOne({ where: { email } });
  if (!user) throw new NotFoundException("Foydalanuvchi topilmadi");

  const currentTime = Date.now();
  if (currentTime > Number(user.otpTime)) {
    throw new BadRequestException("OTP kodining amal qilish muddati tugagan");
  }

  if (user.otp !== otp) {
    throw new BadRequestException("OTP kod xato");
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, 12);

  await this.authRepository.update(user.id, {
    password: hashedNewPassword,
    otp: "",
    otpTime: 0,
  });

  return { message: "Parol muvaffaqiyatli yangilandi. Endi tizimga kirishingiz mumkin." };
}

  findOne(id: number) {
    return `This action returns a #${id} auth`;
  }

  update(id: number, updateAuthInput: UpdateAuthInput) {
    return `This action updates a #${id} auth`;
  }

  remove(id: number) {
    return `This action removes a #${id} auth`;
  }
}
