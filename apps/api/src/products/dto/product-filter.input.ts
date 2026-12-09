import { CraftCategory } from '@craftloom/shared';
import { Field, Float, ID, InputType } from '@nestjs/graphql';
import { IsBoolean, IsEnum, IsMongoId, IsNumber, IsOptional, IsString, Min } from 'class-validator';

@InputType()
export class ProductFilterInput {
  @Field(() => CraftCategory, { nullable: true })
  @IsOptional()
  @IsEnum(CraftCategory)
  category?: CraftCategory;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  search?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  featuredOnly?: boolean;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsMongoId()
  artisanId?: string;
}
