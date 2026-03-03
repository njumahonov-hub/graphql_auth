import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { Auth } from './entities/auth.entity';
import { CreateAuthInput, RegisterResponse } from './dto/create-auth.input';
import { UpdateAuthInput } from './dto/update-auth.input';
import { AuthResponse, VerifyAuthInput } from './dto/verify-auth.dto';
import { LoginAuthInput, LoginResponse } from './dto/login-auth.input';
import { ForgotPasswordInput, ForgotPasswordResponse } from './dto/forgot-auth.input';
import { ResetPasswordInput } from './dto/reset_pas-auth.input';

@Resolver(() => Auth)
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => RegisterResponse)
  createAuth(@Args('createAuthInput') createAuthInput: CreateAuthInput) {
    return this.authService.register(createAuthInput);
  }


  @Mutation(() => AuthResponse )
  verifyAuth(@Args('verifyAuthInput') verifyAuthInput: VerifyAuthInput) {
    return this.authService.verify(verifyAuthInput)
  }

  
  @Mutation(() => LoginResponse )
  loginAuth(@Args('loginAuthInput') loginAuthInput: LoginAuthInput) {
    return this.authService.login(loginAuthInput)
  }

  @Mutation(() => ForgotPasswordResponse)
 forgotPassword(
  @Args('forgotPasswordInput') forgotPasswordInput: ForgotPasswordInput,
) {
  return this.authService.forgotPassword(forgotPasswordInput);
}

@Mutation(() => ForgotPasswordResponse)
async resetPassword(
  @Args('resetPasswordInput') resetPasswordInput: ResetPasswordInput,
) {
  return this.authService.resetPassword(resetPasswordInput);
}
  // @Query(() => [Auth], { name: 'auth' })
  // findAll() {
  //   return this.authService.findAll();
  // }

  @Query(() => Auth, { name: 'auth' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.authService.findOne(id);
  }

  @Mutation(() => Auth)
  updateAuth(@Args('updateAuthInput') updateAuthInput: UpdateAuthInput) {
    return this.authService.update(updateAuthInput.id, updateAuthInput);
  }

  @Mutation(() => Auth)
  removeAuth(@Args('id', { type: () => Int }) id: number) {
    return this.authService.remove(id);
  }
}
