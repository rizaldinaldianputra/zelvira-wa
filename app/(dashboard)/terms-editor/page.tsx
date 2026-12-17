'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Card, Button, Typography, Space, App, Tabs, Spin } from 'antd';
import {
  SaveOutlined,
  EyeOutlined,
  CodeOutlined,
  BoldOutlined,
  ItalicOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  LinkOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';

const { Title, Text } = Typography;

export default function TermsEditorPage() {
  const { message } = App.useApp();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isSuperAdmin = user?.role === 'ROLE_SUPER_ADMIN';

  const [contentHtml, setContentHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isSuperAdmin) {
      router.replace('/dashboard');
      return;
    }
    apiClient
      .get('/auth/terms')
      .then((res) => setContentHtml(res.data?.contentHtml || ''))
      .catch(() => message.error('Gagal memuat Syarat & Ketentuan'))
      .finally(() => setLoading(false));
  }, [isSuperAdmin, router, message]);

  const insertTag = (openTag: string, closeTag: string, placeholder = '') => {
    const el = textareaRef.current;
    if (!el) {
      setContentHtml((prev) => `${prev}\n${openTag}${placeholder}${closeTag}`);
      return;
    }
    const start = el.selectionStart ?? contentHtml.length;
    const end = el.selectionEnd ?? contentHtml.length;
    const selected = contentHtml.slice(start, end) || placeholder;
    const updated =
      contentHtml.slice(0, start) + openTag + selected + closeTag + contentHtml.slice(end);
    setContentHtml(updated);
    setTimeout(() => {
      el.focus();
      const cursor = start + openTag.length + selected.length + closeTag.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiClient.put('/v1/admin/terms', { contentHtml });
      message.success('Syarat & Ketentuan berhasil disimpan!');
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menyimpan Syarat & Ketentuan');
    } finally {
      setSaving(false);
    }
  };

  if (!isSuperAdmin) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <Title level={2} className="!mb-0 !text-2xl sm:!text-3xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <FileTextOutlined className="text-emerald-600" />
            <span>Syarat &amp; Ketentuan</span>
          </Title>
          <Text className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
            HTML Quick Editor — tampil saat user mendaftar atau pertama kali login ke console
          </Text>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<SaveOutlined />}
          loading={saving}
          onClick={handleSave}
          className="btn-primary-gradient border-0 !rounded-xl font-bold shadow-md"
        >
          Simpan Perubahan
        </Button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Spin size="large" />
        </div>
      ) : (
        <Card className="rounded-2xl shadow-sm border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="mb-3 flex flex-wrap gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Button size="small" onClick={() => insertTag('<h3>', '</h3>', 'Judul Bagian')}>
              H3 Judul
            </Button>
            <Button size="small" onClick={() => insertTag('<h4>', '</h4>', 'Subjudul')}>
              H4 Subjudul
            </Button>
            <Button size="small" onClick={() => insertTag('<p>', '</p>', 'Paragraf teks...')}>
              Paragraf
            </Button>
            <Button size="small" icon={<BoldOutlined />} onClick={() => insertTag('<strong>', '</strong>', 'teks tebal')}>
              Bold
            </Button>
            <Button size="small" icon={<ItalicOutlined />} onClick={() => insertTag('<em>', '</em>', 'teks miring')}>
              Italic
            </Button>
            <Button
              size="small"
              icon={<UnorderedListOutlined />}
              onClick={() => insertTag('<ul>\n  <li>', '</li>\n</ul>', 'Poin ketentuan')}
            >
              Bullet List
            </Button>
            <Button
              size="small"
              icon={<OrderedListOutlined />}
              onClick={() => insertTag('<ol>\n  <li>', '</li>\n</ol>', 'Poin bernomor')}
            >
              Number List
            </Button>
            <Button
              size="small"
              icon={<LinkOutlined />}
              onClick={() => insertTag('<a href="https://zelvira.co.id" target="_blank">', '</a>', 'Tautan')}
            >
              Link
            </Button>
          </div>

          <Tabs
            defaultActiveKey="split"
            items={[
              {
                key: 'split',
                label: (
                  <Space size={6}>
                    <CodeOutlined />
                    <span>Editor &amp; Live Preview</span>
                  </Space>
                ),
                children: (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-1.5">HTML Source</div>
                      <textarea
                        ref={textareaRef}
                        value={contentHtml}
                        onChange={(e) => setContentHtml(e.target.value)}
                        rows={16}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="<h3>Syarat & Ketentuan</h3>..."
                      />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1.5">
                        <EyeOutlined /> Preview Tampilan User
                      </div>
                      <div
                        className="h-[360px] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-200"
                        dangerouslySetInnerHTML={{ __html: contentHtml }}
                      />
                    </div>
                  </div>
                ),
              },
              {
                key: 'preview',
                label: (
                  <Space size={6}>
                    <EyeOutlined />
                    <span>Preview Penuh</span>
                  </Space>
                ),
                children: (
                  <div
                    className="min-h-[360px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-5 prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-200"
                    dangerouslySetInnerHTML={{ __html: contentHtml }}
                  />
                ),
              },
            ]}
          />
        </Card>
      )}
    </div>
  );
}
