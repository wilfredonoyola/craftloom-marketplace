import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Artisan, ArtisanDocument } from '../artisans/schemas/artisan.schema';
import { AuthPayload, LoginInput, RegisterInput } from './dto/auth.inputs';
import { hashPassword, verifyPassword } from './password.util';
import { User, UserDocument, UserRole } from './schemas/user.schema';

export const DEMO_USER_EMAIL = 'elena@hearthstone.craft';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Artisan.name) private readonly artisanModel: Model<ArtisanDocument>,
    private readonly jwtService: JwtService,
  ) {}

  private signPayload(user: User): AuthPayload {
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      artisanId: user.artisanId ? String(user.artisanId) : undefined,
      isDemo: user.isDemo,
    });

    return { accessToken, user };
  }

  async register(input: RegisterInput): Promise<AuthPayload> {
    const email = input.email.toLowerCase().trim();
    const existing = await this.userModel.findOne({ email }).exec();
    if (existing) {
      throw new ConflictException(`Account with email "${email}" already exists`);
    }

    const created = new this.userModel({
      name: input.name.trim(),
      email,
      passwordHash: hashPassword(input.password),
      role: UserRole.BUYER,
      isDemo: false,
    });

    const user = await created.save();
    return this.signPayload(user);
  }

  async login(input: LoginInput): Promise<AuthPayload> {
    const email = input.email.toLowerCase().trim();
    const user = await this.userModel.findOne({ email }).exec();
    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.signPayload(user);
  }

  async loginDemo(): Promise<AuthPayload> {
    let demoUser = await this.userModel.findOne({ email: DEMO_USER_EMAIL }).exec();

    if (!demoUser) {
      let defaultArtisan = await this.artisanModel.findOne().exec();
      if (!defaultArtisan) {
        defaultArtisan = await new this.artisanModel({
          name: 'Elena Vance',
          slug: 'hearthstone-ceramics',
          workshopName: 'Hearthstone Ceramics',
          location: 'Portland, Oregon',
          specialty: 'Wood-fired stoneware & tableware',
          bio: 'Elena throws small-batch stoneware using wild Oregon clay and mineral ash glazes.',
          verified: true,
        }).save();
      }

      demoUser = await new this.userModel({
        name: 'Elena Vance (Demo)',
        email: DEMO_USER_EMAIL,
        passwordHash: hashPassword('demo1234'),
        role: UserRole.ARTISAN,
        artisanId: defaultArtisan._id,
        isDemo: true,
      }).save();
    }

    return this.signPayload(demoUser);
  }

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with id "${id}" not found`);
    }
    return user;
  }
}
