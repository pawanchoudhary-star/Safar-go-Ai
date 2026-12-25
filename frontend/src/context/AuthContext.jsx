import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('backload_token') || null);
  const [loading, setLoading] = useState(true);

  // Set default axios header
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }

  // Load user details on initial app load if token exists
  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get('/api/auth/me');
        if (response.data.success) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error.response?.data?.message || error.message);
        // Token invalid or expired
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  // Register User
  const register = async (name, email, phone, password, role = 'owner') => {
    try {
      const response = await axios.post('/api/auth/register', {
        name,
        email,
        phone,
        password,
        role,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed. Please check network connection.',
        message: error.response?.data?.message || 'Registration failed. Please check network connection.',
      };
    }
  };

  // Refresh current user from /api/auth/me
  const refreshUser = async () => {
    if (!token) return null;
    try {
      const response = await axios.get('/api/auth/me');
      if (response.data.success) {
        setUser(response.data.user);
        return response.data.user;
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
    return null;
  };

  // Switch role
  const switchRole = async (role) => {
    try {
      const response = await axios.patch('/api/auth/role', { role });
      if (response.data.success) {
        setUser(response.data.user);
        window.dispatchEvent(new Event('profile-updated'));
        return { success: true, user: response.data.user };
      }
      return { success: false };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to switch role',
      };
    }
  };

  // Verify OTP
  const verifyOtp = async (identifier, otp) => {
    try {
      const response = await axios.post('/api/auth/verify-otp', {
        identifier,
        otp,
      });
      return { success: true, data: response.data };
    } catch (error) {
      const msg = error.response?.data?.message || 'OTP verification failed. Please try again.';
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  // Login User
  const login = async (identifier, password) => {
    try {
      const response = await axios.post('/api/auth/login', {
        identifier,
        password,
      });

      if (response.data.success) {
        const authToken = response.data.token;
        const userData = response.data.user;

        axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
        localStorage.setItem('backload_token', authToken);
        setToken(authToken);
        setUser(userData);
        return { success: true, user: userData };
      }
      return { success: false, message: response.data.message || 'Login failed.' };
    } catch (error) {
      const errorData = error.response?.data;
      return {
        success: false,
        message: errorData?.message || 'Invalid credentials or server error.',
        requiresVerification: errorData?.requiresVerification || false,
        identifier: errorData?.identifier || identifier,
      };
    }
  };

  // Logout User
  const logout = () => {
    localStorage.removeItem('backload_token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  const value = {
    user,
    setUser,
    token,
    loading,
    register,
    verifyOtp,
    verifyOTP: verifyOtp,
    login,
    logout,
    refreshUser,
    switchRole,
    isAuthenticated: !!user && !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
