import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export enum UserRole {
  BUYER = 'BUYER',
  ARTISAN = 'ARTISAN',
}

registerEnumType(UserRole, {
  name: 'UserRole',
  description: 'Marketplace account roles',
});

export type UserDocument = HydratedDocument<User>;

@ObjectType()
@Schema({ timestamps: true })
export class User {
  @Field(() => ID)
  id: string;

  @Field()
  @Prop({ required: true, trim: true })
  name: string;

  @Field()
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Field(() => UserRole)
  @Prop({ type: String, enum: Object.values(UserRole), default: UserRole.BUYER })
  role: UserRole;

  @Field(() => ID, { nullable: true })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Artisan', required: false })
  artisanId?: string;

  @Field()
  @Prop({ default: false })
  isDemo: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
