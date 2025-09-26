import { useState, useEffect } from 'react';
import { toast } from './use-toast';
import apiClient from '../lib/api';

interface User {
  id: number;
  email: string;
  name: string;
  is_admin: boolean;
  created_at: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  // Load user and token from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('access_token');
    
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch (error) {
        console.error('Error loading user from localStorage:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await apiClient.login(email, password);
      
      if (response.error) {
        toast({
          title: "Erro no login",
          description: response.error,
          variant: "destructive",
        });
        return false;
      }

      if (response.data) {
        const { access_token } = response.data;
        setToken(access_token);
        localStorage.setItem('access_token', access_token);

        // Decode JWT to get user info (simplified)
        const payload = JSON.parse(atob(access_token.split('.')[1]));
        const userData: User = {
          id: parseInt(payload.sub),
          email: email,
          name: email.split('@')[0], // Temporary until we get actual user data
          is_admin: false,
          created_at: new Date().toISOString(),
        };
        
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        
        toast({
          title: "Login realizado com sucesso!",
          description: `Bem-vindo de volta, ${userData.name}!`,
        });
        
        return true;
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Erro no login",
        description: "Erro interno. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
    
    return false;
  };

  const register = async (userData: {
    email: string;
    name: string;
    password: string;
  }): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await apiClient.register(userData);
      
      if (response.error) {
        toast({
          title: "Erro no cadastro",
          description: response.error,
          variant: "destructive",
        });
        return false;
      }

      if (response.data) {
        // After successful registration, auto-login
        const loginSuccess = await login(userData.email, userData.password);
        if (loginSuccess) {
          toast({
            title: "Conta criada com sucesso!",
            description: `Bem-vindo(a), ${userData.name}!`,
          });
        }
        return loginSuccess;
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Erro no cadastro",
        description: "Erro interno. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
    
    return false;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    });
  };

  const isAuthenticated = user !== null && token !== null;

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
  };
}