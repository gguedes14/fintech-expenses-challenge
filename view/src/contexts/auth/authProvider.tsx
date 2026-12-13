import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { login as loginRequest } from '../../api/auth/auth';
import { TOKEN_KEY } from '../../api/client';
import type { LoginPayload } from '../../types/auth/auth';
import { AuthContext } from './authContexts';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY),
  );

  const login = useCallback(async (payload: LoginPayload) => {
    const { accessToken } = await loginRequest(payload);
    localStorage.setItem(TOKEN_KEY, accessToken);
    setToken(accessToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated: token !== null, login, logout }),
    [token, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
