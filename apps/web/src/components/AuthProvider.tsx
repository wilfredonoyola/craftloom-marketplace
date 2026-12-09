'use client';

import { useApolloClient, useMutation } from '@apollo/client';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { AUTH_TOKEN_STORAGE_KEY } from '@/lib/apollo-client';
import { GET_ME, LOGIN, LOGIN_DEMO, REGISTER } from '@/lib/graphql/queries';
import { AuthPayload, AuthUser } from '@/lib/types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  loginDemo: () => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useApolloClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [loginMutation] = useMutation<{ login: AuthPayload }>(LOGIN);
  const [registerMutation] = useMutation<{ register: AuthPayload }>(REGISTER);
  const [loginDemoMutation] = useMutation<{ loginDemo: AuthPayload }>(LOGIN_DEMO);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { data } = await client.query<{ me: AuthUser }>({
          query: GET_ME,
          fetchPolicy: 'network-only',
        });
        if (active && data?.me) {
          setUser(data.me);
        }
      } catch {
        window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [client]);

  const applyAuth = useCallback((payload: AuthPayload): AuthUser => {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, payload.accessToken);
    setUser(payload.user);
    return payload.user;
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await loginMutation({
        variables: { input: { email, password } },
      });
      if (!data?.login) {
        throw new Error('Unable to sign in');
      }
      return applyAuth(data.login);
    },
    [applyAuth, loginMutation],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const { data } = await registerMutation({
        variables: { input: { name, email, password } },
      });
      if (!data?.register) {
        throw new Error('Unable to create account');
      }
      return applyAuth(data.register);
    },
    [applyAuth, registerMutation],
  );

  const loginDemo = useCallback(async () => {
    const { data } = await loginDemoMutation();
    if (!data?.loginDemo) {
      throw new Error('Unable to enter demo mode');
    }
    return applyAuth(data.loginDemo);
  }, [applyAuth, loginDemoMutation]);

  const logout = useCallback(() => {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, loginDemo, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
