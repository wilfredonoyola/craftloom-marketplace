import { CraftCategory } from '@craftloom/shared';
import { Field, Float, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { Artisan } from '../../artisans/schemas/artisan.schema';

registerEnumType(CraftCategory, {
  name: 'CraftCategory',
  description: 'Available handcrafted marketplace categories',
});

export type ProductDocument = HydratedDocument<Product>;

@ObjectType()
@Schema({ timestamps: true })
export class Product {
  @Field(() => ID)
  id: string;

  @Field()
  @Prop({ required: true, trim: true })
  title: string;

  @Field()
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Field()
  @Prop({ required: true })
  description: string;

  @Field(() => Float)
  @Prop({ required: true, min: 0 })
  price: number;

  @Field()
  @Prop({ default: 'USD' })
  currency: string;

  @Field(() => CraftCategory)
  @Prop({ type: String, enum: Object.values(CraftCategory), required: true, index: true })
  category: CraftCategory;

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  materials: string[];

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  images: string[];

  @Field(() => Int)
  @Prop({ default: 1, min: 0 })
  stock: number;

  @Field()
  @Prop({ default: false, index: true })
  featured: boolean;

  @Field(() => ID)
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Artisan', required: true, index: true })
  artisanId: string;

  @Field(() => Artisan, { nullable: true })
  artisan?: Artisan;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ title: 'text', description: 'text', materials: 'text' });
