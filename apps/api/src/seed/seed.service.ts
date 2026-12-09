import { CraftCategory } from '@craftloom/shared';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Artisan, ArtisanDocument } from '../artisans/schemas/artisan.schema';
import { DEMO_USER_EMAIL } from '../auth/auth.service';
import { hashPassword } from '../auth/password.util';
import { User, UserDocument, UserRole } from '../auth/schemas/user.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectModel(Artisan.name) private readonly artisanModel: Model<ArtisanDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    const shouldSeed = this.config.get<string>('SEED_ON_BOOT', 'true') === 'true';
    if (!shouldSeed) {
      return;
    }

    try {
      let defaultArtisan = await this.artisanModel.findOne().exec();
      const artisanCount = await this.artisanModel.countDocuments().exec();
      if (artisanCount === 0) {
        this.logger.log('Seeding CraftLoom sample artisans and handcrafted listings...');

        const artisans = await this.artisanModel.insertMany([
          {
            name: 'Elena Vance',
            slug: 'hearthstone-ceramics',
            workshopName: 'Hearthstone Ceramics',
            location: 'Portland, Oregon',
            specialty: 'Wood-fired stoneware & tableware',
            bio: 'Elena throws small-batch stoneware using wild Oregon clay and mineral ash glazes fired in a reduction kiln.',
            avatarUrl: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=400&q=80',
            verified: true,
          },
          {
            name: 'Mateo Rivera',
            slug: 'sierra-loom-co',
            workshopName: 'Sierra Loom Co.',
            location: 'Santa Fe, New Mexico',
            specialty: 'Hand-loomed wool & botanical dyes',
            bio: 'Third-generation weaver crafting heirloom throws and table runners dyed with indigo, cochineal, and marigold.',
            avatarUrl: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=400&q=80',
            verified: true,
          },
          {
            name: 'Clara Lindqvist',
            slug: 'alder-and-grain',
            workshopName: 'Alder & Grain Studio',
            location: 'Burlington, Vermont',
            specialty: 'Hand-turned walnut & cherry woodwork',
            bio: 'Working exclusively with sustainably salvaged New England hardwoods, finished with raw beeswax and walnut oil.',
            avatarUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80',
            verified: true,
          },
        ]);

        const [ceramist, weaver, woodworker] = artisans;
        defaultArtisan = ceramist;

        await this.productModel.insertMany([
          {
            title: 'Speckled Stoneware Pour-Over Carafe',
            slug: 'speckled-stoneware-pour-over-carafe',
            description:
              'Hand-thrown stoneware coffee dripper and matching server finished in a satin oatmeal ash glaze. Designed for slow morning rituals.',
            price: 78,
            currency: 'USD',
            category: CraftCategory.CERAMICS,
            materials: ['Stoneware Clay', 'Mineral Ash Glaze'],
            images: [
              'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
            ],
            stock: 6,
            featured: true,
            artisanId: ceramist._id,
          },
          {
            title: 'Indigo & Natural Wool Loomed Throw',
            slug: 'indigo-natural-wool-loomed-throw',
            description:
              'Woven over four days on a traditional floor loom using unbleached highland wool and fermented botanical indigo yarn.',
            price: 165,
            currency: 'USD',
            category: CraftCategory.TEXTILES,
            materials: ['Highland Wool', 'Natural Indigo Dye'],
            images: [
              'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=900&q=80',
            ],
            stock: 3,
            featured: true,
            artisanId: weaver._id,
          },
          {
            title: 'Hand-Turned Black Walnut Serving Bowl',
            slug: 'hand-turned-black-walnut-serving-bowl',
            description:
              'Lathe-turned from a single block of sustainably felled black walnut, showcasing rich natural heartwood grain and a food-safe beeswax finish.',
            price: 112,
            currency: 'USD',
            category: CraftCategory.WOODWORK,
            materials: ['Black Walnut', 'Organic Beeswax'],
            images: [
              'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
            ],
            stock: 4,
            featured: true,
            artisanId: woodworker._id,
          },
          {
            title: 'Terracotta Bud Vase Trio',
            slug: 'terracotta-bud-vase-trio',
            description:
              'Set of three wheel-thrown minimalist bud vases with raw unglazed bases and warm matte interiors for dried botanicals.',
            price: 54,
            currency: 'USD',
            category: CraftCategory.HOME_DECOR,
            materials: ['Red Terracotta', 'Matte Slip'],
            images: [
              'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=900&q=80',
            ],
            stock: 9,
            featured: false,
            artisanId: ceramist._id,
          },
          {
            title: 'Hand-Carved Cherry Espresso Spoons',
            slug: 'hand-carved-cherry-espresso-spoons',
            description:
              'Pair of delicate whittled coffee spoons carved with traditional gouges and burnished smooth by hand.',
            price: 36,
            currency: 'USD',
            category: CraftCategory.WOODWORK,
            materials: ['American Cherry', 'Walnut Oil'],
            images: [
              'https://images.unsplash.com/photo-1590422749897-47036da0b0ff?auto=format&fit=crop&w=900&q=80',
            ],
            stock: 12,
            featured: false,
            artisanId: woodworker._id,
          },
          {
            title: 'Ochre Botanical Table Runner',
            slug: 'ochre-botanical-table-runner',
            description:
              'Textured cotton-linen table runner dyed with marigold petals and finished with hand-knotted fringe.',
            price: 88,
            currency: 'USD',
            category: CraftCategory.TEXTILES,
            materials: ['Organic Cotton', 'Belgian Linen', 'Marigold Dye'],
            images: [
              'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
            ],
            stock: 5,
            featured: false,
            artisanId: weaver._id,
          },
        ]);

        this.logger.log('Seeded 3 artisans and 6 handcrafted products.');
      }

      const existingDemo = await this.userModel.findOne({ email: DEMO_USER_EMAIL }).exec();
      if (!existingDemo && defaultArtisan) {
        await new this.userModel({
          name: 'Elena Vance (Demo)',
          email: DEMO_USER_EMAIL,
          passwordHash: hashPassword('demo1234'),
          role: UserRole.ARTISAN,
          artisanId: defaultArtisan._id,
          isDemo: true,
        }).save();
        this.logger.log('Seeded CraftLoom demo artisan user.');
      }
    } catch (error) {
      this.logger.warn(
        `Skipped seeding (database may be unavailable yet): ${(error as Error).message}`,
      );
    }
  }
}
