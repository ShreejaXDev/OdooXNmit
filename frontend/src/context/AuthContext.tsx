import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Employee } from '../types';
import { authService } from '../services/authService';
import { employeeService } from '../services/employeeService';
import { DEMO_ACCOUNTS } from '../utils/constants';

interface AuthContextType {
  user: User | null;
  employee: Employee | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (loginId: string, password: string) => Promise<{ success: boolean; role: string }>;
  logout: () => void;
  updateCurrentUserProfile: (data: Partial<Employee>) => Promise<void>;
  changePassword: (current: string, next: string, confirm: string) => Promise<boolean>;
  switchUserRole: (demoAccountLoginId: string) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('dayflow_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [employee, setEmployee] = useState<Employee | null>(() => {
    const saved = localStorage.getItem('dayflow_employee');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('dayflow_token');
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize auth state
  const refreshUserData = useCallback(async () => {
    const storedToken = localStorage.getItem('dayflow_token');
    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    try {
      const data = await authService.getMe();
      setUser(data.user);
      if (data.employee) {
        setEmployee(data.employee);
        localStorage.setItem('dayflow_employee', JSON.stringify(data.employee));
      }
      localStorage.setItem('dayflow_user', JSON.stringify(data.user));
    } catch (e) {
      console.warn('Could not sync user profile from server:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  const login = async (loginId: string, password: string): Promise<{ success: boolean; role: string }> => {
    setIsLoading(true);
    try {
      const response = await authService.login(loginId, password);
      localStorage.setItem('dayflow_token', response.token);
      localStorage.setItem('dayflow_user', JSON.stringify(response.user));
      
      setToken(response.token);
      setUser(response.user);

      if (response.employee) {
        setEmployee(response.employee);
        localStorage.setItem('dayflow_employee', JSON.stringify(response.employee));
      } else {
        setEmployee(null);
        localStorage.removeItem('dayflow_employee');
      }

      return { success: true, role: response.user.role };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setUser(null);
    setEmployee(null);
  };

  const updateCurrentUserProfile = async (data: Partial<Employee>) => {
    if (!employee) return;
    const updated = await employeeService.updateEmployee(employee.id, data);
    setEmployee(updated);
    localStorage.setItem('dayflow_employee', JSON.stringify(updated));
  };

  const changePassword = async (current: string, next: string, confirm: string): Promise<boolean> => {
    const success = await authService.changePassword(current, next, confirm);
    if (success && user) {
      const updatedUser = { ...user, mustChangePassword: false };
      setUser(updatedUser);
      localStorage.setItem('dayflow_user', JSON.stringify(updatedUser));
    }
    return success;
  };

  const switchUserRole = async (demoLoginId: string) => {
    const target = DEMO_ACCOUNTS.find(a => a.loginId === demoLoginId);
    if (target) {
      await login(target.loginId, target.password);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        employee,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout,
        updateCurrentUserProfile,
        changePassword,
        switchUserRole,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
