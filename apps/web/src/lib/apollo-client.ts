import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

export const AUTH_TOKEN_STORAGE_KEY = 'craftloom_token';

const graphqlUri =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/graphql';

export function createApolloClient() {
  const httpLink = new HttpLink({
    uri: graphqlUri,
  });

  const authLink = setContext((_, { headers }) => {
    const token =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
        : null;

    return {
      headers: {
        ...headers,
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    };
  });

  return new ApolloClient({
    link: authLink.concat(httpLink),
    cache: new InMemoryCache(),
  });
}
