import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtUserPayload } from '../guards/gql-auth.guard';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): JwtUserPayload | undefined => {
    const gqlCtx = GqlExecutionContext.create(context);
    return gqlCtx.getContext<{ req?: { user?: JwtUserPayload } }>()?.req?.user;
  },
);
