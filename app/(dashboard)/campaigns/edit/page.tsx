'use client';

import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Typography, Select, Radio, DatePicker, message, Row, Col, Switch, InputNumber, Modal, Spin, Tag } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, RetweetOutlined, ShopOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { useGroups } from '@/hooks/useGroups';

const { Title, Text } = Typography;

export default function EditCampaignPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams?.get('id');

  const [loading, setLoading] = useState(false);
  const [scheduleType, setScheduleType] = useState('now');
  const [randomizeDelay, setRandomizeDelay] = useState(true);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const mediaUrl = Form.useWatch('mediaUrl', form);
  const queryClient = useQueryClient();
  const { data: groups, isLoading: loadingGroups } = useGroups();

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await apiClient.get('/v1/products');
      return res.data || [];
    },
  });

  const { data: campaign, isLoading: loadingCampaign } = useQuery({
    queryKey: ['campaigns', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await apiClient.get(`/v1/campaigns/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (campaign) {
      form.setFieldsValue({
        name: campaign.name,
        target: campaign.targetType,
        message: campaign.messageTemplate,
        mediaUrl: campaign.mediaUrl || '',
        minDelay: campaign.minDelaySeconds ?? 15,
        maxDelay: campaign.maxDelaySeconds ?? 35,
        batchSize: campaign.batchSize ?? 25,
        batchRestSeconds: campaign.batchRestSeconds ?? 120,
        scheduleType: campaign.status === 'scheduled' ? 'later' : 'now',
      });
      setScheduleType(campaign.status === 'scheduled' ? 'later' : 'now');
    }
  }, [campaign, form]);

  const parseSpintax = (text: string) => {
    let parsed = text;
    let match;
    const regex = /\{([^{}]+)\}/g;
    while ((match = regex.exec(parsed)) !== null) {
      const options = match[1].split('|');
      const replacement = options[Math.floor(Math.random() * options.length)];
      parsed = parsed.substring(0, match.index) + replacement + parsed.substring(match.index + match[0].length);
      regex.lastIndex = 0; // reset regex
    }
    return parsed;
  };

  const handlePreviewSpintax = () => {
    const text = form.getFieldValue('message') || '';
    if (!text) {
      message.warning('Tulis template pesan dengan Spintax terlebih dahulu.');
      return;
    }
    setPreviewText(parseSpintax(text));
    setPreviewModalVisible(true);
  };

  const handleSelectProduct = (prodId?: number) => {
    setSelectedProductId(prodId || null);
    if (!prodId) return;
    const prod = products.find((p: any) => p.id === prodId);
    if (!prod) return;

    const currentMessage = form.getFieldValue('message') || '';
    const productSnippet = `\n\n🛍️ *PRODUK:* ${prod.name}\n🏷️ Kategori: ${prod.category || 'General'}\n💰 Harga: Rp ${(prod.price || 0).toLocaleString('id-ID')}\n📦 Stok: ${prod.qty ?? 0} unit\n\nBalas pesan ini untuk order langsung!`;

    if (!currentMessage.trim()) {
      form.setFieldsValue({
        message: `Halo {{name}}, kami memiliki penawaran spesial untuk Anda:${productSnippet}`,
        mediaUrl: prod.imageUrl || form.getFieldValue('mediaUrl') || '',
      });
    } else {
      form.setFieldsValue({
        message: `${currentMessage.trim()}${productSnippet}`,
        mediaUrl: prod.imageUrl || form.getFieldValue('mediaUrl') || '',
      });
    }
    message.success(
      prod.imageUrl
        ? `Info & gambar produk "${prod.name}" disisipkan ke template pesan.`
        : `Info produk "${prod.name}" disisipkan ke template pesan.`
    );
  };

  const onFinish = async (values: any) => {
    if (!id) return;
    setLoading(true);
    try {
      const payload = {
        name: values.name,
        targetType: values.target,
        messageTemplate: values.message,
        mediaUrl: values.mediaUrl || null,
        minDelaySeconds: randomizeDelay ? (values.minDelay ?? 15) : 15,
        maxDelaySeconds: randomizeDelay ? (values.maxDelay ?? 35) : 15,
        batchSize: randomizeDelay ? (values.batchSize ?? 25) : 25,
        batchRestSeconds: randomizeDelay ? (values.batchRestSeconds ?? 120) : 60,
        status: values.scheduleType === 'now' ? 'running' : 'scheduled',
      };
      await apiClient.put(`/v1/campaigns/${id}`, payload);
      message.success('Campaign successfully updated!');
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      router.push('/campaigns');
    } catch {
      message.error('Failed to update campaign.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingCampaign) {
    return <div className="flex justify-center items-center h-64"><Spin size="large" /></div>;
  }

  if (!campaign) {
    return <div>Campaign not found.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => router.push('/campaigns')}
          className="text-lg w-10 h-10 hover:bg-gray-100 flex items-center justify-center rounded-xl"
        />
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 tracking-tight">Edit Campaign</Title>
          <Text className="text-gray-500 font-medium uppercase tracking-wider text-xs">Update your broadcast details</Text>
        </div>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        size="large"
      >
        <Row gutter={[24, 24]}>
          {/* Main Campaign Form */}
          <Col xs={24} lg={16}>
            <Card className="shadow-lg rounded-2xl border-gray-100 p-4 md:p-6 bg-white space-y-4">
              <Form.Item
                name="name"
                label={<span className="font-semibold text-gray-700">Campaign Name</span>}
                rules={[{ required: true, message: 'Please enter campaign name' }]}
              >
                <Input placeholder="e.g. Promo Ramadhan 2026" className="rounded-xl !h-11" />
              </Form.Item>

              <Form.Item
                name="target"
                label={<span className="font-semibold text-gray-700">Target Audience / Group</span>}
                rules={[{ required: true, message: 'Please select target audience' }]}
              >
                <Select
                  placeholder="Select contacts group"
                  className="rounded-xl !h-11"
                  loading={loadingGroups}
                  options={[
                    { label: 'All Contacts', value: 'all' },
                    ...(groups?.map((g: any) => ({
                      label: `${g.name} (${g.contactCount || 0} Contacts)`,
                      value: g.id,
                    })) || [])
                  ]}
                />
              </Form.Item>

              {/* Product Selector for Campaign */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-indigo-900 text-sm flex items-center gap-1.5">
                    <ShopOutlined className="text-indigo-600" /> Pilih Produk Promosi (Opsional)
                  </span>
                  {selectedProductId && (
                    <Tag color="indigo" className="font-medium">
                      Produk Terpilih
                    </Tag>
                  )}
                </div>
                <Select
                  placeholder="Pilih produk dari master katalog untuk promosi..."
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
                <div className="text-[11px] text-indigo-700/80 mt-1.5">
                  Memilih produk akan otomatis menyisipkan nama, kategori, harga, dan stok ke dalam pesan template.
                </div>
              </div>

              <Form.Item name="mediaUrl" hidden>
                <Input />
              </Form.Item>
              {mediaUrl && (
                <div className="mb-4 p-3 rounded-xl border border-indigo-200 bg-indigo-50/40 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={mediaUrl}
                      alt="Gambar Produk"
                      className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                    />
                    <div>
                      <div className="text-sm font-semibold text-gray-800">
                        Gambar Produk Terlampir
                      </div>
                      <div className="text-xs text-gray-500">
                        Akan dikirim ke WhatsApp beserta pesan campaign di bawah.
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
                name="message"
                label={<span className="font-semibold text-gray-700">Message Template</span>}
                rules={[{ required: true, message: 'Please enter message template' }]}
                extra={
                  <div className="text-xs text-gray-400 mt-2 bg-gray-50 p-3 rounded-lg border border-gray-150 leading-relaxed">
                    <div className="mb-2">💡 <span className="font-medium">Variables supported:</span> Use <code className="font-mono bg-white px-1 py-0.5 rounded border">{"{{name}}"}</code> to insert contact's name, or <code className="font-mono bg-white px-1 py-0.5 rounded border">{"{{phone}}"}</code> for the phone number.</div>
                    <div>🔄 <span className="font-medium">Spintax (Anti-Ban):</span> Gunakan <code className="font-mono bg-white px-1 py-0.5 rounded border">{"{Halo|Hai|Selamat Pagi}"}</code> untuk mengacak kata sapaan agar pesan tidak terdeteksi sebagai spam.</div>
                    <Button type="link" size="small" icon={<RetweetOutlined />} onClick={handlePreviewSpintax} className="p-0 mt-2 font-bold">
                      Test Preview Spintax
                    </Button>
                  </div>
                }
              >
                <Input.TextArea
                  placeholder="Halo {{name}}, dapatkan promo menarik khusus hari ini saja..."
                  className="rounded-xl py-3"
                  rows={8}
                />
              </Form.Item>
            </Card>
          </Col>

          {/* Schedule Settings & Action Card */}
          <Col xs={24} lg={8}>
            <Card className="shadow-lg rounded-2xl border-gray-100 p-4 bg-white space-y-6">
              <div>
                <h4 className="text-base font-bold text-gray-800 mb-4">Scheduling Options</h4>

                <Form.Item name="scheduleType" className="!mb-4">
                  <Radio.Group
                    onChange={(e) => setScheduleType(e.target.value)}
                    value={scheduleType}
                    className="flex flex-col gap-3"
                  >
                    <Radio value="now" className="font-medium text-gray-700">
                      Send Immediately
                    </Radio>
                    <Radio value="later" className="font-medium text-gray-700">
                      Schedule For Later
                    </Radio>
                  </Radio.Group>
                </Form.Item>

                {scheduleType === 'later' && (
                  <Form.Item
                    name="scheduleDate"
                    rules={[{ required: true, message: 'Please select scheduled date' }]}
                    className="!mb-0 transition-all duration-300"
                  >
                    <DatePicker
                      showTime
                      className="w-full rounded-xl !h-11"
                      placeholder="Select date & time"
                    />
                  </Form.Item>
                )}
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h4 className="text-base font-bold text-gray-800 mb-4">Anti-Ban Strategy</h4>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-medium text-gray-700">Randomize Delay</span>
                  <Switch checked={randomizeDelay} onChange={setRandomizeDelay} />
                </div>
                {randomizeDelay && (
                  <div className="space-y-3 p-4 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
                    <div className="flex gap-3">
                      <Form.Item name="minDelay" label="Min Delay (detik)" className="!mb-0 w-1/2" initialValue={15}>
                        <InputNumber min={5} max={120} className="w-full rounded-lg" />
                      </Form.Item>
                      <Form.Item name="maxDelay" label="Max Delay (detik)" className="!mb-0 w-1/2" initialValue={35}>
                        <InputNumber min={10} max={300} className="w-full rounded-lg" />
                      </Form.Item>
                    </div>
                    <div className="flex gap-3">
                      <Form.Item name="batchSize" label="Istirahat tiap (pesan)" className="!mb-0 w-1/2" initialValue={25}>
                        <InputNumber min={5} max={200} className="w-full rounded-lg" />
                      </Form.Item>
                      <Form.Item name="batchRestSeconds" label="Lama Istirahat (detik)" className="!mb-0 w-1/2" initialValue={120}>
                        <InputNumber min={15} max={1800} className="w-full rounded-lg" />
                      </Form.Item>
                    </div>
                    <div className="text-[11px] text-emerald-700/90 dark:text-emerald-300/90 leading-relaxed">
                      🛡️ Otomatis simulasi mengetik, jeda acak antar pesan, jeda istirahat per batch, dan auto-pause jika terdeteksi 3x gagal berturut-turut.
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-6 space-y-3">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  icon={<SaveOutlined />}
                  className="w-full btn-primary-gradient !h-11 !rounded-xl font-bold shadow-md hover:shadow-lg flex items-center justify-center"
                >
                  Save Changes
                </Button>
                <Button
                  size="large"
                  onClick={() => router.push('/campaigns')}
                  className="w-full rounded-xl font-semibold border-gray-200"
                >
                  Cancel
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </Form>

      <Modal
        title={<div className="flex items-center gap-2"><RetweetOutlined className="text-blue-500" /> <span className="font-bold">Spintax Preview &amp; Saran</span></div>}
        open={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        centered
        footer={[
          <Button key="close" onClick={() => setPreviewModalVisible(false)}>
            Tutup
          </Button>,
          <Button
            key="apply"
            onClick={() => {
              form.setFieldValue('message', previewText);
              message.success('Hasil preview diterapkan ke inputan pesan!');
              setPreviewModalVisible(false);
            }}
          >
            Terapkan ke Inputan
          </Button>,
          <Button
            key="spin"
            type="primary"
            icon={<RetweetOutlined />}
            onClick={() => setPreviewText(parseSpintax(form.getFieldValue('message') || ''))}
          >
            Spin Again
          </Button>,
        ]}
      >
        <div className="space-y-4 mt-3">
          <div>
            <div className="text-xs font-semibold text-gray-600 mb-2">
              💡 Klik Saran Spintax untuk langsung menyisipkan ke inputan pesan:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                '{Halo|Hai|Selamat Pagi}',
                '{Kak|Bapak/Ibu|Sobat}',
                '{promo spesial|penawaran khusus|diskon menarik}',
                '{yuk cek sekarang|balas pesan ini ya|info lengkap balas CHAT}',
              ].map((snippet) => (
                <Button
                  key={snippet}
                  size="small"
                  className="!text-xs !rounded-lg border-emerald-200 text-emerald-700 hover:!border-emerald-400"
                  onClick={() => {
                    const current = form.getFieldValue('message') || '';
                    const updated = current ? `${current} ${snippet}` : snippet;
                    form.setFieldValue('message', updated);
                    setPreviewText(parseSpintax(updated));
                    message.success(`Disisipkan: ${snippet}`);
                  }}
                >
                  + {snippet}
                </Button>
              ))}
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 whitespace-pre-wrap text-gray-800">
            {previewText}
          </div>
          <div className="text-xs text-gray-500">
            Tekan <strong>&quot;Spin Again&quot;</strong> untuk melihat variasi lain, atau klik saran di atas untuk menyisipkan ke template pesan.
          </div>
        </div>
      </Modal>
    </div>
  );
}
