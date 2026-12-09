import { Field, ObjectType, Query, Resolver } from '@nestjs/graphql';

@ObjectType()
export class HealthStatus {
  @Field()
  status: string;

  @Field()
  service: string;

  @Field()
  timestamp: string;
}

@Resolver()
export class AppResolver {
  @Query(() => HealthStatus, { description: 'Check API health status' })
  health(): HealthStatus {
    return {
      status: 'ok',
      service: 'craftloom-api',
      timestamp: new Date().toISOString(),
    };
  }
}
