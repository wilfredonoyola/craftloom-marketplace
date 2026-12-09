import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { ArtisansService } from '../artisans/artisans.service';
import { Artisan } from '../artisans/schemas/artisan.schema';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { GqlAuthGuard, JwtUserPayload } from '../auth/guards/gql-auth.guard';
import { CreateProductInput } from './dto/create-product.input';
import { ProductFilterInput } from './dto/product-filter.input';
import { ProductsService } from './products.service';
import { Product } from './schemas/product.schema';

@Resolver(() => Product)
export class ProductsResolver {
  constructor(
    private readonly productsService: ProductsService,
    private readonly artisansService: ArtisansService,
  ) {}

  @Query(() => [Product], { name: 'products', description: 'List handcrafted products with optional filters' })
  findAll(@Args('filter', { nullable: true }) filter?: ProductFilterInput): Promise<Product[]> {
    return this.productsService.findAll(filter);
  }

  @Query(() => Product, { name: 'product', description: 'Get a single handcrafted item by slug' })
  findBySlug(@Args('slug') slug: string): Promise<Product> {
    return this.productsService.findBySlug(slug);
  }

  @Mutation(() => Product, { description: 'Create a new handcrafted product listing' })
  @UseGuards(GqlAuthGuard)
  createProduct(
    @Args('input') input: CreateProductInput,
    @CurrentUser() user?: JwtUserPayload,
  ): Promise<Product> {
    return this.productsService.create(input, user?.artisanId);
  }

  @ResolveField(() => Artisan, { nullable: true })
  artisan(@Parent() product: Product): Promise<Artisan> {
    return this.artisansService.findById(String(product.artisanId));
  }
}
