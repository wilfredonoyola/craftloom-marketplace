import { CraftCategory } from '@craftloom/shared';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { ArtisansService } from '../artisans/artisans.service';
import { ProductsService } from './products.service';
import { Product } from './schemas/product.schema';

describe('ProductsService', () => {
  let service: ProductsService;
  let artisansService: { findById: jest.Mock };
  let mockModel: jest.Mock & {
    find: jest.Mock;
    findOne: jest.Mock;
  };

  const sampleProduct = {
    id: '65f000000000000000000010',
    title: 'Speckled Stoneware Carafe',
    slug: 'speckled-stoneware-carafe',
    description: 'Hand-thrown stoneware coffee server.',
    price: 78,
    currency: 'USD',
    category: CraftCategory.CERAMICS,
    materials: ['Stoneware Clay'],
    images: [],
    stock: 4,
    featured: true,
    artisanId: '65f000000000000000000001',
  };

  beforeEach(async () => {
    const saveMock = jest.fn().mockResolvedValue(sampleProduct);
    mockModel = Object.assign(jest.fn().mockImplementation(() => ({ save: saveMock })), {
      find: jest.fn(),
      findOne: jest.fn(),
    });
    artisansService = { findById: jest.fn().mockResolvedValue({ id: '65f000000000000000000001' }) };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getModelToken(Product.name), useValue: mockModel },
        { provide: ArtisansService, useValue: artisansService },
      ],
    }).compile();

    service = moduleRef.get(ProductsService);
  });

  it('filters products by category, featuredOnly, maxPrice, and search', async () => {
    const exec = jest.fn().mockResolvedValue([sampleProduct]);
    const sort = jest.fn().mockReturnValue({ exec });
    mockModel.find.mockReturnValue({ sort });

    const result = await service.findAll({
      category: CraftCategory.CERAMICS,
      featuredOnly: true,
      maxPrice: 100,
      search: 'stoneware',
    });

    expect(result).toEqual([sampleProduct]);
    expect(mockModel.find).toHaveBeenCalledWith(
      expect.objectContaining({
        category: CraftCategory.CERAMICS,
        featured: true,
        price: { $lte: 100 },
        $or: expect.any(Array),
      }),
    );
  });

  it('throws NotFoundException when product slug is missing', async () => {
    mockModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
    await expect(service.findBySlug('non-existent')).rejects.toThrow(NotFoundException);
  });

  it('creates a product using fallback artisanId from authenticated user', async () => {
    mockModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    const created = await service.create(
      {
        title: 'Speckled Stoneware Carafe',
        description: 'Hand-thrown stoneware coffee server.',
        price: 78,
        category: CraftCategory.CERAMICS,
      },
      '65f000000000000000000001',
    );

    expect(artisansService.findById).toHaveBeenCalledWith('65f000000000000000000001');
    expect(created).toEqual(sampleProduct);
  });

  it('throws BadRequestException if no artisanId or fallback is supplied', async () => {
    await expect(
      service.create({
        title: 'Orphan Craft',
        description: 'Missing artisan identifier.',
        price: 30,
        category: CraftCategory.WOODWORK,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
