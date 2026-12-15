'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Form, Input, Button, Card, Typography, Select, Switch, message, Row, Col, Spin, Tag } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, ShopOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

const { Title, Text } = Typography;

function EditAutoResponderForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const mediaUrl = Form.useWatch('mediaUrl', form);

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await apiClient.get('/v1/products');
      return res.data || [];
    },
  });

  const handleSelectProduct = (prodId?: number) => {
    setSelectedProductId(prodId || null);
    if (!prodId) return;
    const prod = products.find((p: any) => p.id === prodId);
    if (!prod) return;

    const currentMessage = form.getFieldValue('replyMessage') || '';
    const productSnippet = `\n\n🛍️ *PRODUK:* ${prod.name}\n🏷️ Kategori: ${prod.category || 'General'}\n💰 Harga: Rp ${(prod.price || 0).toLocaleString('id-ID')}\n📦 Stok: ${prod.qty ?? 0} unit\n\nBalas pesan ini jika berminat memesan!`;

    if (!currentMessage.trim()) {
      form.setFieldsValue({
        replyMessage: `Halo Kak! Berikut detail produk yang Anda cari:${productSnippet}`,
        mediaUrl: prod.imageUrl || form.getFieldValue('mediaUrl') || '',
      });
    } else {
      form.setFieldsValue({
        replyMessage: `${currentMessage.trim()}${productSnippet}`,
        mediaUrl: prod.imageUrl || form.getFieldValue('mediaUrl') || '',
      });
    }
    message.success(
      prod.imageUrl
        ? `Info & gambar produk "${prod.name}" disisipkan ke balasan otomatis.`
        : `Info produk "${prod.name}" disisipkan ke balasan otomatis.`
    );
  };

  useEffect(() => {
    const loadRule = async () => {
      try {
        const response = await apiClient.get(`/v1/auto-responder-rules/${id}`);
        form.setFieldsValue(response.data);
      } catch {
        message.error('Gagal mengambil data aturan Auto-Responder.');
      } finally {
        setFetching(false);
      }
    };

    if (id) {
      loadRule();
    }
  }, [id, form]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await apiClient.put(`/v1/auto-responder-rules/${id}`, values);
      message.success('Aturan Auto-Responder berhasil diperbarui!');
      queryClient.invalidateQueries({ queryKey: ['autoresponder'] });
      router.push('/autoresponder');
    } catch {
      message.error('Gagal memperbarui aturan Auto-Responder.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spin size="large" description="Memuat aturan..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push('/autoresponder')}
          className="text-lg w-10 h-10 hover:bg-gray-100 flex items-center justify-center rounded-xl"
        />
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">Edit Auto-Responder</Title>
          <Text className="text-gray-500 font-medium uppercase tracking-wider text-xs">Ubah konfigurasi balasan pesan otomatis</Text>
        </div>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        size="large"
      >
        <Card className="shadow-lg rounded-2xl border-gray-100 dark:border-slate-800 p-4 md:p-6 bg-white dark:bg-slate-900">
          <Row gutter={[24, 24]}>
            <Col xs={24} md={12}>
              <Form.Item 
                name="keyword" 
                label={<span className="font-semibold text-gray-700 dark:text-gray-200">Keyword</span>}
                rules={[{ required: true, message: 'Masukkan keyword pemicu' }]}
                extra={<span className="text-xs text-gray-400">Pesan masuk yang memicu balasan ini.</span>}
              >
                <Input placeholder="Contoh: HARGA, PROMO, HEMAT" className="rounded-xl !h-11" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="conditionType" 
                label={<span className="font-semibold text-gray-700 dark:text-gray-200">Condition Type</span>}
                rules={[{ required: true }]}
              >
                <Select className="rounded-xl !h-11">
                  <Select.Option value="exact">Exact Match (Sama Persis)</Select.Option>
                  <Select.Option value="contains">Contains (Mengandung Kata)</Select.Option>
                  <Select.Option value="starts_with">Starts With (Diawali Kata)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Product Selector */}
            <Col xs={24}>
              <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-300 text-sm flex items-center gap-1.5">
                    <ShopOutlined className="text-emerald-600" /> Sisipkan Produk dari Katalog (Opsional)
                  </span>
                  {selectedProductId && (
                    <Tag color="green" className="font-medium">
                      Produk Terpilih
                    </Tag>
                  )}
                </div>
                <Select
                  placeholder="Pilih produk untuk otomatis disisipkan ke balasan..."
                  allowClear
                  className="w-full !rounded-xl"
                  loading={loadingProducts}
                  value={selectedProductId}
                  onChange={(val) => handleSelectProduct(val)}
                  options={products.map((p: any) => ({
                    label: `${p.name} - ${p.category || 'General'} (Rp ${(p.price || 0).toLocaleString('id-ID')} | Stok: ${p.qty ?? 0})`,
                    value: p.id,
                  }))}
                />
                <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-1.5">
                  Memilih produk akan otomatis menyisipkan nama, kategori, harga, dan stok ke dalam pesan balasan.
                </div>
              </div>
            </Col>

            <Col xs={24}>
              <Form.Item name="mediaUrl" hidden>
                <Input />
              </Form.Item>
              {mediaUrl && (
                <div className="mb-4 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={mediaUrl}
                      alt="Gambar Produk"
                      className="w-16 h-16 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                    />
                    <div>
                      <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        Gambar Produk Terlampir
                      </div>
                      <div className="text-xs text-gray-500">
                        Akan dikirim ke WhatsApp beserta pesan balasan di bawah.
                      </div>
                    </div>
                  </div>
                  <Button
                    danger
                    size="small"
                    onClick={() => form.setFieldValue('mediaUrl', '')}
                  >
                    Hapus Gambar
                  </Button>
                </div>
              )}
              <Form.Item 
                name="replyMessage" 
                label={<span className="font-semibold text-gray-700 dark:text-gray-200">Reply Message</span>}
                rules={[{ required: true, message: 'Masukkan pesan balasan' }]}
                extra={<span className="text-xs text-gray-400">Balasan yang akan dikirim otomatis ke pelanggan.</span>}
              >
                <Input.TextArea rows={6} placeholder="Tulis balasan otomatis Anda di sini..." className="rounded-xl py-3" />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-gray-100 dark:border-slate-700">
                <Form.Item name="isActive" valuePropName="checked" noStyle>
                  <Switch />
                </Form.Item>
                <span className="font-medium text-gray-700 dark:text-gray-200">Aktifkan aturan ini</span>
              </div>
            </Col>
          </Row>

          <div className="flex justify-end gap-3 pt-8 mt-4 border-t border-gray-100 dark:border-slate-800">
            <Button 
              size="large" 
              onClick={() => router.push('/autoresponder')}
              className="rounded-xl font-semibold border-gray-200 px-8"
            >
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              icon={<SaveOutlined />}
              className="btn-primary-gradient !h-10 !rounded-xl font-bold shadow-md hover:shadow-lg px-8"
            >
              Save Changes
            </Button>
          </div>
        </Card>
      </Form>
    </div>
  );
}

export default function EditAutoResponderPage() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center py-24"><Spin size="large" /></div>}>
      <EditAutoResponderForm />
    </Suspense>
  );
}
