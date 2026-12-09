import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ArtisanDocument = HydratedDocument<Artisan>;

@ObjectType()
@Schema({ timestamps: true })
export class Artisan {
  @Field(() => ID)
  id: string;

  @Field()
  @Prop({ required: true, trim: true })
  name: string;

  @Field()
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Field()
  @Prop({ required: true, trim: true })
  workshopName: string;

  @Field()
  @Prop({ required: true, trim: true })
  location: string;

  @Field()
  @Prop({ required: true, trim: true })
  specialty: string;

  @Field()
  @Prop({ required: true })
  bio: string;

  @Field({ nullable: true })
  @Prop()
  avatarUrl?: string;

  @Field()
  @Prop({ default: true })
  verified: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const ArtisanSchema = SchemaFactory.createForClass(Artisan);
