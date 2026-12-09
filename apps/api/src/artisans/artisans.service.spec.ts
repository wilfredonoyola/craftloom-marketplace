import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { ArtisansService } from './artisans.service';
import { Artisan } from './schemas/artisan.schema';

describe('ArtisansService', () => {
  let service: ArtisansService;
  let mockModel: jest.Mock & {
    find: jest.Mock;
    findById: jest.Mock;
    findOne: jest.Mock;
  };

  const sampleArtisan = {
    id: '65f000000000000000000001',
    name: 'Elena Vance',
    slug: 'hearthstone-ceramics',
    workshopName: 'Hearthstone Ceramics',
    location: 'Portland, Oregon',
    specialty: 'Stoneware',
    bio: 'Throws small-batch stoneware.',
    verified: true,
  };

  beforeEach(async () => {
    const saveMock = jest.fn().mockResolvedValue(sampleArtisan);
    mockModel = Object.assign(jest.fn().mockImplementation(() => ({ save: saveMock })), {
      find: jest.fn(),
      findById: jest.fn(),
      findOne: jest.fn(),
    });

    const moduleRef = await Test.createTestingModule({
      providers: [
        ArtisansService,
        { provide: getModelToken(Artisan.name), useValue: mockModel },
      ],
    }).compile();

    service = moduleRef.get(ArtisansService);
  });

  it('lists all artisans sorted by creation date', async () => {
    const exec = jest.fn().mockResolvedValue([sampleArtisan]);
    const sort = jest.fn().mockReturnValue({ exec });
    mockModel.find.mockReturnValue({ sort });

    const result = await service.findAll();
    expect(result).toEqual([sampleArtisan]);
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  it('throws NotFoundException when artisan id does not exist', async () => {
    mockModel.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
    await expect(service.findById('missing-id')).rejects.toThrow(NotFoundException);
  });

  it('finds an artisan by slug', async () => {
    mockModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(sampleArtisan) });
    const result = await service.findBySlug('hearthstone-ceramics');
    expect(result.workshopName).toBe('Hearthstone Ceramics');
  });

  it('creates an artisan and generates workshop slug', async () => {
    mockModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    const created = await service.create({
      name: 'Elena Vance',
      workshopName: 'Hearthstone Ceramics',
      location: 'Portland, Oregon',
      specialty: 'Stoneware',
      bio: 'Throws small-batch stoneware.',
    });

    expect(mockModel).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'hearthstone-ceramics' }),
    );
    expect(created).toEqual(sampleArtisan);
  });

  it('throws ConflictException when workshop slug already exists', async () => {
    mockModel.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(sampleArtisan) });

    await expect(
      service.create({
        name: 'Elena Vance',
        workshopName: 'Hearthstone Ceramics',
        location: 'Portland, Oregon',
        specialty: 'Stoneware',
        bio: 'Throws small-batch stoneware.',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
