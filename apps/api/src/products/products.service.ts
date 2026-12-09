import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { ArtisansService } from '../artisans/artisans.service';
import { CreateProductInput } from './dto/create-product.input';
import { ProductFilterInput } from './dto/product-filter.input';
import { Product, ProductDocument } from './schemas/product.schema';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    private readonly artisansService: ArtisansService,
  ) {}

  async findAll(filter?: ProductFilterInput): Promise<Product[]> {
    const query: FilterQuery<ProductDocument> = {};

    if (filter?.category) {
      query.category = filter.category;
    }
    if (filter?.featuredOnly) {
      query.featured = true;
    }
    if (filter?.maxPrice !== undefined) {
      query.price = { $lte: filter.maxPrice };
    }
    if (filter?.artisanId) {
      query.artisanId = filter.artisanId;
    }
    if (filter?.search?.trim()) {
      const regex = new RegExp(filter.search.trim(), 'i');
      query.$or = [{ title: regex }, { description: regex }, { materials: regex }];
    }

    return this.productModel.find(query).sort({ featured: -1, createdAt: -1 }).exec();
  }

  async findBySlug(slug: string): Promise<Product> {
    const product = await this.productModel.findOne({ slug }).exec();
    if (!product) {
      throw new NotFoundException(`Product "${slug}" not found`);
    }
    return product;
  }

  async create(input: CreateProductInput, fallbackArtisanId?: string): Promise<Product> {
    const artisanId = input.artisanId ?? fallbackArtisanId;
    if (!artisanId) {
      throw new BadRequestException('An artisan workshop ID is required to list a craft');
    }
    await this.artisansService.findById(artisanId);

    const baseSlug = slugify(input.title);
    const existing = await this.productModel.findOne({ slug: baseSlug }).exec();
    const uniqueSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = new this.productModel({
      ...input,
      artisanId,
      slug: uniqueSlug,
    });
    return created.save();
  }
}
