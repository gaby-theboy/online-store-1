import { createContext, useState, useEffect } from 'react';
import { signUp as wixSignUp, signIn as wixSignIn } from '../api/wixApi';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const normalizeUser = (rawUser = {}) => {
    const fullName = rawUser.name || '';
    const nameParts = fullName.trim().split(/\s+/);
    const firstName = rawUser.firstName || nameParts[0] || '';
    const lastName = rawUser.lastName || nameParts.slice(1).join(' ') || '';
    const normalizedRole = String(rawUser.role || rawUser.usertype || 'client').trim().toLowerCase();

    return {
      ...rawUser,
      firstName,
      lastName,
      name: rawUser.name || `${firstName} ${lastName}`.trim(),
      phone: rawUser.phone || 'Not Provided',
      role: normalizedRole,
      usertype: normalizedRole,
    };
  };

  const setSession = (userData, token = 'session-token') => {
    const normalizedUser = normalizeUser(userData);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    localStorage.setItem('userToken', token);
    setUser(normalizedUser);
    setIsAuthenticated(true);
  };

  // Load user from localStorage on mount (session persistence)
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const userToken = localStorage.getItem('userToken');
    if (savedUser && userToken) {
      try {
        const userData = normalizeUser(JSON.parse(savedUser));
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Failed to load user session:', error);
      }
    }
    setLoading(false);
  }, []);

  const signUp = async (email, password, name) => {
    try {
      const response = await wixSignUp(email, password, name);
      
      if (response.error) {
        throw new Error(response.error);
      }

      const userData = {
        id: response.userId,
        email: response.email,
        name: response.name,
      };

      setSession(userData, response.token);
      return userData;
    } catch (error) {
      console.error('Sign up failed:', error);
      throw error;
    }
  };

  const signIn = async (email, password) => {
    try {
      const response = await wixSignIn(email, password);
      
      if (response.error) {
        throw new Error(response.error);
      }

      const userData = {
        id: response.userId,
        email: response.email,
        name: response.name,
      };

      setSession(userData, response.token);
      return userData;
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  };

  const logOut = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('userToken');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        signUp,
        signIn,
        setSession,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
