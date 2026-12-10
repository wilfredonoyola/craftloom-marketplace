import { buildSchema, graphql } from 'graphql';
import { NextRequest, NextResponse } from 'next/server';
import { JwtClaims, verifyToken } from '@/lib/server/jwt';
import {
  CreateProductArgs,
  createProductListing,
  findArtisanBySlug,
  findProductBySlug,
  findUserById,
  listArtisans,
  listProducts,
  loginDemoAccount,
  loginWithCredentials,
  ProductFilterArgs,
  registerAccount,
} from '@/lib/server/marketplace-store';

const schema = buildSchema(`
  enum CraftCategory {
    CERAMICS
    TEXTILES
    WOODWORK
    JEWELRY
    LEATHERCRAFT
    GLASSWARE
    HOME_DECOR
  }

  enum UserRole {
    BUYER
    ARTISAN
  }

  type HealthStatus {
    status: String!
    service: String!
    timestamp: String!
  }

  type Artisan {
    id: ID!
    name: String!
    slug: String!
    workshopName: String!
    location: String!
    specialty: String
    bio: String
    avatarUrl: String
    verified: Boolean!
  }

  type Product {
    id: ID!
    title: String!
    slug: String!
    description: String!
    price: Float!
    currency: String!
    category: CraftCategory!
    materials: [String!]!
    images: [String!]!
    stock: Int!
    featured: Boolean!
    artisan: Artisan
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    artisanId: ID
    isDemo: Boolean!
  }

  type AuthPayload {
    accessToken: String!
    user: User!
  }

  input ProductFilterInput {
    category: CraftCategory
    search: String
    featuredOnly: Boolean
    maxPrice: Float
    artisanId: ID
  }

  input CreateProductInput {
    title: String!
    description: String!
    price: Float!
    currency: String
    category: CraftCategory!
    materials: [String!]
    images: [String!]
    stock: Int
    featured: Boolean
    artisanId: ID
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  type Query {
    health: HealthStatus!
    artisans: [Artisan!]!
    artisan(slug: String!): Artisan!
    products(filter: ProductFilterInput): [Product!]!
    product(slug: String!): Product!
    me: User!
  }

  type Mutation {
    login(input: LoginInput!): AuthPayload!
    register(input: RegisterInput!): AuthPayload!
    loginDemo: AuthPayload!
    createProduct(input: CreateProductInput!): Product!
  }
`);

interface GqlContext {
  user: JwtClaims | null;
}

const rootValue = {
  health: () => ({
    status: 'ok',
    service: 'craftloom-nextjs-api',
    timestamp: new Date().toISOString(),
  }),
  artisans: () => listArtisans(),
  artisan: ({ slug }: { slug: string }) => findArtisanBySlug(slug),
  products: ({ filter }: { filter?: ProductFilterArgs }) => listProducts(filter),
  product: ({ slug }: { slug: string }) => findProductBySlug(slug),
  me: (_args: unknown, ctx: GqlContext) => {
    if (!ctx.user?.sub) {
      throw new Error('Authentication required');
    }
    return findUserById(ctx.user.sub);
  },
  login: ({ input }: { input: { email: string; password: string } }) =>
    loginWithCredentials(input.email, input.password),
  register: ({
    input,
  }: {
    input: { name: string; email: string; password: string };
  }) => registerAccount(input.name, input.email, input.password),
  loginDemo: () => loginDemoAccount(),
  createProduct: (
    { input }: { input: CreateProductArgs },
    ctx: GqlContext,
  ) => {
    if (!ctx.user?.sub) {
      throw new Error('Authentication token is required');
    }
    return createProductListing(input, ctx.user.artisanId);
  },
};

function getRequestUser(request: NextRequest): JwtClaims | null {
  const authHeader = request.headers.get('authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token ? verifyToken(token) : null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      query?: string;
      variables?: Record<string, unknown>;
      operationName?: string;
    };

    if (!body.query) {
      return NextResponse.json({ error: 'GraphQL query is required' }, { status: 400 });
    }

    const result = await graphql({
      schema,
      source: body.query,
      rootValue,
      contextValue: { user: getRequestUser(request) },
      variableValues: body.variables,
      operationName: body.operationName,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { errors: [{ message: (error as Error).message }] },
      { status: 400 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'craftloom-nextjs-graphql',
    endpoint: '/api/graphql',
  });
}
