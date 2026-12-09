import { Module } from '@nestjs/common';
import { ArtisansModule } from '../artisans/artisans.module';
import { AuthModule } from '../auth/auth.module';
import { ProductsModule } from '../products/products.module';
import { SeedService } from './seed.service';

@Module({
  imports: [ArtisansModule, AuthModule, ProductsModule],
  providers: [SeedService],
})
export class SeedModule {}
