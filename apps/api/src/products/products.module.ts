import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ArtisansModule } from '../artisans/artisans.module';
import { AuthModule } from '../auth/auth.module';
import { ProductsResolver } from './products.resolver';
import { ProductsService } from './products.service';
import { Product, ProductSchema } from './schemas/product.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
    ArtisansModule,
    AuthModule,
  ],
  providers: [ProductsService, ProductsResolver],
  exports: [ProductsService, MongooseModule],
})
export class ProductsModule {}
