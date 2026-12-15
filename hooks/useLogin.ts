import { useState } from 'react';
import { App } from 'antd';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/auth.store';
import { authService } from '../services/auth.service';
import { LoginRequest, User } from '../types/auth.types';

export type ViewState = 'login' | 'forgot' | 'otp' | 'reset' | 'wa-login' | 'wa-otp';

export const useLogin = () => {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<ViewState>('login');
  const [waPhone, setWaPhone] = useState('');
  const setAuth = useAuthStore((state) => state.setAuth);
  const router = useRouter();

  const onLogin = async (values: LoginRequest) => {
    setLoading(true);
    try {
      const data = await authService.login(values);

      const user: User = {
        id: data.id,
        username: data.username,
        email: data.email,
        role: data.role,
        accessibleMenus: data.accessibleMenus,
      };

      setAuth(data.token, user);
      message.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      message.error(error.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const onWaLogin = async (values: { phone: string }) => {
    setLoading(true);
    try {
      await authService.requestWaOtp(values.phone);
      setWaPhone(values.phone);
      message.success('WhatsApp OTP sent!');
      setView('wa-otp');
    } catch {
      message.error('Failed to send OTP to WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  const onWaVerifyOtp = async (values: { otp: string }) => {
    setLoading(true);
    try {
      const data = await authService.verifyWaOtp(waPhone, values.otp);
      
      const user: User = {
        id: data.id,
        username: data.username,
        email: data.email,
        role: data.role,
        accessibleMenus: data.accessibleMenus,
      };

      setAuth(data.token, user);
      message.success('WhatsApp Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      message.error(error.message || 'Failed to verify WhatsApp OTP.');
    } finally {
      setLoading(false);
    }
  };

  const onForgot = async (values: { email: string }) => {
    setLoading(true);
    try {
      await authService.requestEmailOtp(values.email);
      message.success('OTP sent to your email!');
      setView('otp');
    } catch {
      message.error('Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (values: { email: string; otp: string }) => {
    setLoading(true);
    try {
      await authService.verifyEmailOtp(values.email || '', values.otp);
      message.success('OTP verified!');
      setView('reset');
    } catch {
      message.error('Failed to verify OTP. Use 123456 for testing.');
    } finally {
      setLoading(false);
    }
  };

  const onReset = async (values: { password: string }) => {
    setLoading(true);
    try {
      await authService.resetPassword(values.password);
      message.success('Password successfully reset! Please login.');
      setView('login');
    } catch {
      message.error('Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    view,
    setView,
    onLogin,
    onWaLogin,
    onWaVerifyOtp,
    onForgot,
    onVerifyOtp,
    onReset,
  };
};
