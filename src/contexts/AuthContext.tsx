import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import agent from '@/api/agent';
import type { User, LoginRequest, Role } from '@/types';

interface AuthContextType {
  user: User | null;
  role: Role | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = async () => {
    const token = agent.getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const userData = await agent.Account.me();
      setUser(userData);
      
      // Check if user is root
      if (userData.root) {
        setRole('root');
      } else {
        // Check enrollments to determine if admin/tutor
        try {
          const enrollments = await agent.Account.getEnrollments();
          const maxRole = Math.max(...enrollments.map(e => e.role), 0);
          const userRole: Role = maxRole >= 2 ? 'admin' : maxRole >= 1 ? 'tutor' : 'student';
          setRole(userRole);
          localStorage.setItem('user_role', userRole);
        } catch {
          setRole('student');
        }
      }
    } catch (error) {
      agent.clearToken();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (credentials: LoginRequest) => {
    const response = await agent.Auth.login(credentials);
    agent.setToken(response.access_token);
    
    const userData = await agent.Account.me();
    setUser(userData);
    
    // Check if user is root
    if (userData.root) {
      setRole('root');
      localStorage.setItem('user_role', 'root');
    } else {
      // Check enrollments to determine role
      try {
        const enrollments = await agent.Account.getEnrollments();
        const maxRole = Math.max(...enrollments.map(e => e.role), 0);
        const userRole: Role = maxRole >= 2 ? 'admin' : maxRole >= 1 ? 'tutor' : 'student';
        setRole(userRole);
        localStorage.setItem('user_role', userRole);
      } catch {
        setRole('student');
        localStorage.setItem('user_role', 'student');
      }
    }
    
    localStorage.setItem('user_email', userData.email);
  };

  const logout = () => {
    agent.clearToken();
    setUser(null);
    setRole(null);
  };

  const refreshUser = async () => {
    if (!agent.getToken()) return;
    
    try {
      const userData = await agent.Account.me();
      setUser(userData);
    } catch (error) {
      logout();
    }
  };

  const value: AuthContextType = {
    user,
    role,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
