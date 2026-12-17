'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Drawer } from 'antd';
import { Sidebar, SidebarContent } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { useAuthStore } from '../../store/auth.store';
import { useUiStore } from '../../store/ui.store';
import { apiClient } from '../../lib/axios';
import { useRouter } from 'next/navigation';
import { useGlobalSocket } from '../../hooks/useGlobalSocket';

const { Content } = Layout;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { token, setAuth } = useAuthStore();
  const { mobileMenuOpen, setMobileMenuOpen } = useUiStore();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  // Initialize global Socket.IO connection once for the whole dashboard
  useGlobalSocket();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !token) {
      router.push('/');
      return;
    }
    if (isClient && token) {
      apiClient
        .get('/auth/me')
        .then((res) => {
          if (res.data) {
            setAuth(res.data.token || token, res.data);
          }
        })
        .catch(() => {
          // 401 handled by axios interceptor
        });
    }
  }, [isClient, token, router, setAuth]);

  if (!isClient) return null; // Prevent hydration mismatch

  if (!token) {
    return null; // Will redirect in useEffect
  }

  return (
    <Layout className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Drawer Sidebar */}
      <Drawer
        placement="left"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        width={260}
        styles={{ body: { padding: 0 } }}
        closable={false}
      >
        <SidebarContent onClose={() => setMobileMenuOpen(false)} />
      </Drawer>

      <Layout className="flex flex-col min-h-screen h-[100dvh] overflow-hidden bg-slate-50 dark:bg-slate-950">
        <Header />
        <Content className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-slate-950 p-3 sm:p-4 md:p-6 transition-colors duration-300">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
