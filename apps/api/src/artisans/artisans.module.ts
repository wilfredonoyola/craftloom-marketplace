import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ArtisansResolver } from './artisans.resolver';
import { ArtisansService } from './artisans.service';
import { Artisan, ArtisanSchema } from './schemas/artisan.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Artisan.name, schema: ArtisanSchema }])],
  providers: [ArtisansService, ArtisansResolver],
  exports: [ArtisansService, MongooseModule],
})
export class ArtisansModule {}
