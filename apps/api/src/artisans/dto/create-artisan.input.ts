import { Field, InputType } from '@nestjs/graphql';
import { IsBoolean, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

@InputType()
export class CreateArtisanInput {
  @Field()
  @IsString()
  @MinLength(2)
  name: string;

  @Field()
  @IsString()
  @MinLength(2)
  workshopName: string;

  @Field()
  @IsString()
  @MinLength(2)
  location: string;

  @Field()
  @IsString()
  @MinLength(2)
  specialty: string;

  @Field()
  @IsString()
  @MinLength(10)
  bio: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  avatarUrl?: string;

  @Field({ nullable: true, defaultValue: true })
  @IsOptional()
  @IsBoolean()
  verified?: boolean;
}
