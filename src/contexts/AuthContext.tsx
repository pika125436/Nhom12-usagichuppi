import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'http://192.168.1.10:3000';
const SESSION_KEY = 'flower_shop_session';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string | null;
  avatarUrl?: string | null;
  role?: string | null;
  createdAt?: string;
};

type AuthSession = { token: string; user: AuthUser };
type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, phone: string, password: string) => Promise<void>;
  updateProfile: (name: string, phone: string) => Promise<void>;
  updateAvatar: (avatar: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

function normalizeAvatarUrl(raw?: string | null): string | null {
  if (!raw) return null;
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('file://') || raw.startsWith('content://') || raw.startsWith('data:image')) {
    return raw;
  }
  return `${API_URL}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

function normalizeUser(rawUser: AuthUser, fallbackAvatar?: string | null): AuthUser {
  const resolvedAvatar =
    normalizeAvatarUrl(rawUser.avatarUrl) ||
    normalizeAvatarUrl(rawUser.avatar) ||
    normalizeAvatarUrl(fallbackAvatar) ||
    null;

  return {
    ...rawUser,
    avatar: resolvedAvatar,
    avatarUrl: resolvedAvatar,
  };
}

async function saveSession(session: AuthSession) {
  const value = JSON.stringify(session);
  if (Platform.OS === 'web') {
    localStorage.setItem(SESSION_KEY, value);
  } else {
    await SecureStore.setItemAsync(SESSION_KEY, value);
  }
}

async function readSession(): Promise<AuthSession | null> {
  try {
    const value = Platform.OS === 'web'
      ? localStorage.getItem(SESSION_KEY)
      : await SecureStore.getItemAsync(SESSION_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

async function clearSession() {
  if (Platform.OS === 'web') {
    localStorage.removeItem(SESSION_KEY);
  } else {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const session = await readSession();
      if (session?.token) {
        const cachedUser = session.user ? normalizeUser(session.user) : null;
        setToken(session.token);
        setUser(cachedUser);

        try {
          const response = await fetch(`${API_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${session.token}` },
          });
          if (response.ok) {
            const data = await response.json();
            // Nếu server trả về user không có avatar hoặc rỗng, giữ lại avatar đã lưu trong session
            const mergedUser = normalizeUser(
              data.user,
              cachedUser?.avatarUrl || cachedUser?.avatar || null
            );
            const restored = { token: session.token, user: mergedUser };
            setUser(mergedUser);
            await saveSession(restored);
          } else {
            await clearSession();
            setToken(null);
            setUser(null);
          }
        } catch {
          // Giữ phiên cục bộ để ứng dụng vẫn mở được khi server tạm thời offline.
        }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Không thể đăng nhập');
    const normalized = normalizeUser(data.user);
    await saveSession({ token: data.token, user: normalized });
    setToken(data.token);
    setUser(normalized);
  };

  const register = async (name: string, email: string, phone: string, password: string) => {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Không thể đăng ký');
    const normalized = normalizeUser(data.user);
    await saveSession({ token: data.token, user: normalized });
    setToken(data.token);
    setUser(normalized);
  };

  const updateProfile = async (name: string, phone: string) => {
    if (!token) throw new Error('Bạn cần đăng nhập lại');
    const response = await fetch(`${API_URL}/api/auth/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, phone }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Không thể cập nhật tài khoản');
    const mergedUser = normalizeUser(data.user, user?.avatarUrl || user?.avatar || null);
    await saveSession({ token, user: mergedUser });
    setUser(mergedUser);
  };

  const updateAvatar = async (avatar: string) => {
    if (!token) throw new Error('Bạn cần đăng nhập lại');

    // Cập nhật lạc quan trước để dù server chỉ trả về message vẫn giữ được avatar
    const optimisticUser = user ? normalizeUser({ ...user, avatar, avatarUrl: avatar }, avatar) : null;
    if (optimisticUser) {
      setUser(optimisticUser);
      await saveSession({ token, user: optimisticUser });
    }

    const response = await fetch(`${API_URL}/api/auth/me/avatar`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ avatar }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Không thể cập nhật ảnh đại diện');

    const finalUser = data.user
      ? normalizeUser(data.user, avatar)
      : optimisticUser;

    if (finalUser) {
      await saveSession({ token, user: finalUser });
      setUser(finalUser);
    }
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch(`${API_URL}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
    await clearSession();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, updateProfile, updateAvatar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được dùng trong AuthProvider');
  return context;
}