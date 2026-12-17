import { LoginRequest, JwtResponse } from '../types/auth.types';
import { getApiUrl } from '../lib/axios';

const getAuthUrl = () => `${getApiUrl()}/auth`;

export const authService = {
  login: async (data: LoginRequest): Promise<JwtResponse> => {
    // The backend uses 'username' but the form uses 'email' field for the username.
    // If the form sends { email, password }, we map email -> username.
    const payload = {
      username: data.email || data.username,
      password: data.password,
    };

    const response = await fetch(`${getAuthUrl()}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Login failed');
    }

    return response.json();
  },

  requestWaOtp: async (phone: string) => {
    const response = await fetch(`${getAuthUrl()}/login/wa/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: phone }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to request WA OTP');
    }
  },

  verifyWaOtp: async (phone: string, otp: string): Promise<JwtResponse> => {
    const response = await fetch(`${getAuthUrl()}/login/wa/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: phone, otp }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to verify WA OTP');
    }
    return response.json();
  },

  requestEmailOtp: async (email: string) => {
    // Mock API Call for forgot password since not implemented in backend yet
    return new Promise((resolve) => setTimeout(resolve, 1000));
  },

  verifyEmailOtp: async (email: string, otp: string) => {
    const response = await fetch(`${getAuthUrl()}/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to verify Email OTP');
    }
  },

  resetPassword: async (password: string) => {
    // Mock API Call
    return new Promise((resolve) => setTimeout(resolve, 1000));
  },

  getGoogleStartUrl: () => `${getAuthUrl()}/google/start`,

  getMeWithToken: async (token: string): Promise<JwtResponse> => {
    const response = await fetch(`${getAuthUrl()}/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error('Failed to verify Google login session');
    }
    return response.json();
  },
};
