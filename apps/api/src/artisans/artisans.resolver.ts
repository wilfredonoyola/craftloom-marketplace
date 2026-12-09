import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ArtisansService } from './artisans.service';
import { CreateArtisanInput } from './dto/create-artisan.input';
import { Artisan } from './schemas/artisan.schema';

@Resolver(() => Artisan)
export class ArtisansResolver {
  constructor(private readonly artisansService: ArtisansService) {}

  @Query(() => [Artisan], { name: 'artisans', description: 'List all registered artisans' })
  findAll(): Promise<Artisan[]> {
    return this.artisansService.findAll();
  }

  @Query(() => Artisan, { name: 'artisan', description: 'Find an artisan by slug' })
  findBySlug(@Args('slug') slug: string): Promise<Artisan> {
    return this.artisansService.findBySlug(slug);
  }

  @Query(() => Artisan, { name: 'artisanById', description: 'Find an artisan by ID' })
  findById(@Args('id', { type: () => ID }) id: string): Promise<Artisan> {
    return this.artisansService.findById(id);
  }

  @Mutation(() => Artisan, { description: 'Register a new artisan workshop' })
  createArtisan(@Args('input') input: CreateArtisanInput): Promise<Artisan> {
    return this.artisansService.create(input);
  }
}
