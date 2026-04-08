import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAuthStore } from '../store/authStore';
import { apiService } from '../services/api';

// Import User type from authStore
interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  phone_number?: string;
  country_code: string;
  language_preference: string;
  is_active: boolean;
  is_verified: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    isHydrated,
    setUser,
    setTokens,
    clearAuth,
    setLoading,
    initialize,
  } = useAuthStore();

  // Initialize store on mount
  useEffect(() => {
    console.log('Initializing auth store...');
    initialize();
  }, [initialize]);

  // Effect to validate tokens after initialization
  useEffect(() => {
    if (!isHydrated) {
      console.log('Waiting for store initialization...');
      return;
    }

    const validateAuth = async () => {
      console.log('Validating auth, accessToken:', !!accessToken, 'user:', !!user);

      if (accessToken && !user) {
        try {
          console.log('Validating token by fetching profile...');
          const response = await apiService.auth.getProfile();
          const userData = response.data.data;
          console.log('Profile validation successful');
          setUser(userData);
        } catch (error) {
          console.error('Failed to fetch profile:', error);
          // Token invalid, clear auth
          clearAuth();
        }
      } else if (!accessToken) {
        console.log('No access token found');
      } else {
        console.log('User already loaded or token validated');
      }
    };

    validateAuth();
  }, [isHydrated, accessToken, user, setUser, clearAuth]);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await apiService.auth.login({ email, password });
      const { user: userData, accessToken: newAccessToken, refreshToken } = response.data.data;
      
      // Handle case where tokens are null
      if (newAccessToken && refreshToken) {
        setTokens(newAccessToken, refreshToken);
      }

      setUser(userData);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, fullName: string) => {
    try {
      setLoading(true);
      const response = await apiService.auth.register({ email, password, full_name: fullName });
      const { user: userData, accessToken: newAccessToken, refreshToken } = response.data.data;
      
      // Handle case where tokens are null (email confirmation required)
      if (newAccessToken && refreshToken) {
        setTokens(newAccessToken, refreshToken);
      }
      
      setUser(userData);
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiService.auth.logout();
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with logout even if API fails
    } finally {
      clearAuth();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
