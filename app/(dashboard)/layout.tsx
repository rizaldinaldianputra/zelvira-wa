'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Drawer, Modal, Button, Checkbox, App } from 'antd';
import { FileTextOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { Sidebar, SidebarContent } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { useAuthStore } from '../../store/auth.store';
import { useUiStore } from '../../store/ui.store';
import { apiClient } from '../../lib/axios';
import { useRouter } from 'next/navigation';
import { useGlobalSocket } from '../../hooks/useGlobalSocket';

const { Content } = Layout;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { message } = App.useApp();
  const { token, user, setAuth } = useAuthStore();
  const { mobileMenuOpen, setMobileMenuOpen } = useUiStore();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [termsHtml, setTermsHtml] = useState('');
  const [termsChecked, setTermsChecked] = useState(false);
  const [acceptingTerms, setAcceptingTerms] = useState(false);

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
            if (res.data.role !== 'ROLE_SUPER_ADMIN' && res.data.termsAccepted !== true) {
              apiClient
                .get('/auth/terms')
                .then((tRes) => {
                  setTermsHtml(tRes.data?.contentHtml || '');
                  setTermsModalOpen(true);
                })
                .catch(() => {});
            } else {
              setTermsModalOpen(false);
            }
          }
        })
        .catch(() => {
          // 401 handled by axios interceptor
        });
    }
  }, [isClient, token, router, setAuth]);

  const handleAcceptTerms = async () => {
    setAcceptingTerms(true);
    try {
      await apiClient.post('/v1/users/accept-terms');
      if (user && token) {
        setAuth(token, { ...(user as any), termsAccepted: true } as any);
      }
      setTermsModalOpen(false);
      message.success('Terima kasih telah menyetujui Syarat & Ketentuan.');
    } catch {
      message.error('Gagal menyimpan persetujuan Syarat & Ketentuan.');
    } finally {
      setAcceptingTerms(false);
    }
  };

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

      <Modal
        open={termsModalOpen}
        closable={false}
        maskClosable={false}
        centered
        width={640}
        title={
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
            <FileTextOutlined className="text-lg" />
            <span>Syarat &amp; Ketentuan Penggunaan</span>
          </div>
        }
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <Checkbox
              checked={termsChecked}
              onChange={(e) => setTermsChecked(e.target.checked)}
            >
              <span className="text-xs sm:text-sm font-medium">
                Saya telah membaca dan menyetujui Syarat &amp; Ketentuan
              </span>
            </Checkbox>
            <Button
              type="primary"
              size="large"
              icon={<CheckCircleOutlined />}
              disabled={!termsChecked}
              loading={acceptingTerms}
              onClick={handleAcceptTerms}
              className="btn-primary-gradient border-0 rounded-xl font-bold"
            >
              Setuju &amp; Lanjutkan
            </Button>
          </div>
        }
      >
        <div
          className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-4 prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-200"
          dangerouslySetInnerHTML={{ __html: termsHtml }}
        />
      </Modal>
    </Layout>
  );
}
