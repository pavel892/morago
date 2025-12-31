import { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import type { RoleType } from './AuthContext';
import { userLogin } from '../../services/auth';
import type { LoginApiResponse } from '../../services/auth';
import { useTranslation } from 'react-i18next';

type FormTypes = {
  phone: string;
  password: string;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [phone, setPhone] = useState<string | null>(null);
  const [role, setRole] = useState<RoleType | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const { t } = useTranslation('login');

  // 🔁 восстановление сессии
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedRole = localStorage.getItem('role') as RoleType | null;
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedRole) {
      setToken(storedToken);
      setRole(storedRole);
    }

    if (storedUser) {
      setPhone(JSON.parse(storedUser).phone ?? null);
    }
  }, []);

  async function login(
    formData: FormTypes
  ): Promise<LoginApiResponse> {
    try {
      const res = await userLogin(formData);

      // 🔐 token
      localStorage.setItem('token', res.token);
      setToken(res.token);

      // 👤 role
      localStorage.setItem('role', res.roles);
      setRole(res.roles);

      // 👤 user
      const fullName = `${res.firstName ?? ''} ${res.lastName ?? ''}`.trim();

      localStorage.setItem(
        'user',
        JSON.stringify({
          id: res.id,
          name: fullName || '—',
          phone: res.phone,
        })
      );

      setPhone(res.phone);

      return res;
    } catch {
      throw new Error(t('input_error'));
    }
  }

  function logout() {
    setToken(null);
    setRole(null);
    setPhone(null);
    localStorage.clear();
  }

  return (
    <AuthContext.Provider
      value={{
        phone,
        setPhone,
        role,
        token,
        login,
        logout,
        resetToken,
        setResetToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};