import { createContext } from 'react';
import type { LoginApiResponse } from '../../services/auth';

export type RoleType =
  | 'ROLE_ADMIN'
  | 'ROLE_USER'
  | 'ROLE_TRANSLATOR';

export interface AuthContextType {
  phone: string | null;
  setPhone: (phone: string | null) => void;

  role: RoleType | null;
  token: string | null;

  login: (
    formData: { phone: string; password: string },
    expectedRole: RoleType
  ) => Promise<LoginApiResponse>;

  logout: () => void;

  resetToken: string | null;
  setResetToken: (token: string | null) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);