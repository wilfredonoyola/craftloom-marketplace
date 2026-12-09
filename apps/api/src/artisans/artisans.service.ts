import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateArtisanInput } from './dto/create-artisan.input';
import { Artisan, ArtisanDocument } from './schemas/artisan.schema';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class ArtisansService {
  constructor(
    @InjectModel(Artisan.name)
    private readonly artisanModel: Model<ArtisanDocument>,
  ) {}

  async findAll(): Promise<Artisan[]> {
    return this.artisanModel.find().sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<Artisan> {
    const artisan = await this.artisanModel.findById(id).exec();
    if (!artisan) {
      throw new NotFoundException(`Artisan with id "${id}" not found`);
    }
    return artisan;
  }

  async findBySlug(slug: string): Promise<Artisan> {
    const artisan = await this.artisanModel.findOne({ slug }).exec();
    if (!artisan) {
      throw new NotFoundException(`Artisan "${slug}" not found`);
    }
    return artisan;
  }

  async create(input: CreateArtisanInput): Promise<Artisan> {
    const baseSlug = slugify(input.workshopName);
    const existing = await this.artisanModel.findOne({ slug: baseSlug }).exec();
    if (existing) {
      throw new ConflictException(`Workshop slug "${baseSlug}" already exists`);
    }

    const created = new this.artisanModel({
      ...input,
      slug: baseSlug,
    });
    return created.save();
  }
}
