import { Test } from '@nestjs/testing';
import { AppResolver } from './app.resolver';

describe('AppResolver', () => {
  let resolver: AppResolver;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [AppResolver],
    }).compile();

    resolver = moduleRef.get(AppResolver);
  });

  it('returns healthy status for CraftLoom API', () => {
    const result = resolver.health();
    expect(result.status).toBe('ok');
    expect(result.service).toBe('craftloom-api');
    expect(typeof result.timestamp).toBe('string');
  });
});
