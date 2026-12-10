import { CraftCategory } from '@craftloom/shared';
import { verifyToken } from './jwt';
import {
  createProductListing,
  findProductBySlug,
  listArtisans,
  listProducts,
  loginDemoAccount,
  loginWithCredentials,
  registerAccount,
} from './marketplace-store';

describe('Next.js self-contained marketplace store', () => {
  it('exposes seeded artisans and filtered products', () => {
    expect(listArtisans().length).toBeGreaterThanOrEqual(3);

    const ceramics = listProducts({ category: CraftCategory.CERAMICS });
    expect(ceramics.length).toBeGreaterThanOrEqual(1);
    expect(ceramics.every((p) => p.category === CraftCategory.CERAMICS)).toBe(true);
  });

  it('logs in via one-click demo mode and signs a verifiable JWT', () => {
    const payload = loginDemoAccount();
    expect(payload.user.isDemo).toBe(true);
    expect(payload.user.artisanId).toBe('artisan-1');

    const claims = verifyToken(payload.accessToken);
    expect(claims?.sub).toBe(payload.user.id);
    expect(claims?.artisanId).toBe('artisan-1');
  });

  it('registers a new account and rejects wrong passwords', () => {
    const email = `maker-${Date.now()}@craftloom.test`;
    const created = registerAccount('Test Maker', email, 'secret123');
    expect(created.user.email).toBe(email);

    const loggedIn = loginWithCredentials(email, 'secret123');
    expect(loggedIn.user.id).toBe(created.user.id);

    expect(() => loginWithCredentials(email, 'bad-pass')).toThrow(
      'Invalid email or password',
    );
  });

  it('creates a new craft listing and resolves it by slug', () => {
    const created = createProductListing(
      {
        title: `Store Unit Bowl ${Date.now()}`,
        description: 'Wheel-thrown stoneware bowl tested in unit spec.',
        price: 55,
        category: CraftCategory.CERAMICS,
        materials: ['Stoneware'],
        images: ['/api/upload/sample.png'],
        stock: 2,
        featured: true,
      },
      'artisan-1',
    );

    const found = findProductBySlug(created.slug);
    expect(found.title).toBe(created.title);
    expect(found.artisan?.workshopName).toBe('Hearthstone Ceramics');
  });
});
