import { UnauthorizedException, UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { AuthPayload, LoginInput, RegisterInput } from './dto/auth.inputs';
import { GqlAuthGuard, JwtUserPayload } from './guards/gql-auth.guard';
import { User } from './schemas/user.schema';

@Resolver(() => User)
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Query(() => User, { description: 'Get the currently authenticated marketplace user' })
  @UseGuards(GqlAuthGuard)
  me(@CurrentUser() currentUser?: JwtUserPayload): Promise<User> {
    if (!currentUser?.sub) {
      throw new UnauthorizedException('Authentication required');
    }
    return this.authService.findById(currentUser.sub);
  }

  @Mutation(() => AuthPayload, { description: 'Sign in with email and password' })
  login(@Args('input') input: LoginInput): Promise<AuthPayload> {
    return this.authService.login(input);
  }

  @Mutation(() => AuthPayload, { description: 'Register a new marketplace account' })
  register(@Args('input') input: RegisterInput): Promise<AuthPayload> {
    return this.authService.register(input);
  }

  @Mutation(() => AuthPayload, {
    description: 'Sign in immediately using the pre-configured demo artisan account',
  })
  loginDemo(): Promise<AuthPayload> {
    return this.authService.loginDemo();
  }
}
