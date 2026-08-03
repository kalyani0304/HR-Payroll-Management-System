import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/auth';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial check on load
    const storedUser = localStorage.getItem('ps_user');
    const storedToken = localStorage.getItem('ps_token');
    
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);
      setUser(data.user);
      setToken(data.token);
      setIsAuthenticated(true);
      return data.user;
    } catch (error) {
      setIsAuthenticated(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (registerData) => {
    return await authService.register(registerData);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        token, 
        isAuthenticated, 
        loading, 
        login, 
        register, 
        logout,
        isAdmin: user?.role === 'Admin',
        isHR: user?.role === 'HR',
        isEmployee: user?.role === 'Employee',
        hasPermission: (allowedRoles) => allowedRoles.includes(user?.role)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
export default AuthContext;
