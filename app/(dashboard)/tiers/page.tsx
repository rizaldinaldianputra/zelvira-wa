'use client';

import React from 'react';
import {
  App,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { apiClient } from '../../../lib/axios';
import { useAuthStore } from '../../../store/auth.store';

interface Tier {
  id?: number;
  name: string;
  price?: number | null;
  description?: string | null;
  maxConnects?: number | null;
  maxSends?: number | null;
  maxImports?: number | null;
  maxDevices?: number | null;
  maxContacts?: number | null;
  maxMessagesPerMonth?: number | null;
  maxActiveCampaigns?: number | null;
  maxAutoResponderRules?: number | null;
  accessibleMenus?: string[];
}

const menuOptions = [
  'dashboard',
  'contacts',
  'groups',
  'products',
  'autoresponder',
  'ai-assistant',
  'campaigns',
  'schedule',
  'devices',
  'logs',
  'settings',
];

const limitFields: Array<{ name: keyof Tier; label: string }> = [
  { name: 'maxDevices', label: 'Max Devices' },
  { name: 'maxContacts', label: 'Max Contacts' },
  { name: 'maxMessagesPerMonth', label: 'Max Messages / Month' },
  { name: 'maxActiveCampaigns', label: 'Max Active Campaigns' },
  { name: 'maxAutoResponderRules', label: 'Max Auto-Responder Rules' },
  { name: 'maxImports', label: 'Max Contact Imports' },
];

export default function TierManagementPage() {
  const { message, modal } = App.useApp();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [form] = Form.useForm<Tier>();
  const [tiers, setTiers] = React.useState<Tier[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [editingTier, setEditingTier] = React.useState<Tier | null>(null);
  const [open, setOpen] = React.useState(false);

  const isSuperAdmin = user?.role === 'ROLE_SUPER_ADMIN';

  const fetchTiers = React.useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<Tier[]>('/tiers');
      setTiers(response.data);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Failed to load tiers');
    } finally {
      setLoading(false);
    }
  }, [message]);

  React.useEffect(() => {
    if (!isSuperAdmin) {
      router.replace('/dashboard');
      return;
    }
    fetchTiers();
  }, [fetchTiers, isSuperAdmin, router]);

  const openCreate = () => {
    setEditingTier(null);
    form.setFieldsValue({
      name: '',
      price: 0,
      description: '',
      maxDevices: 1,
      maxContacts: 100,
      maxMessagesPerMonth: 500,
      maxActiveCampaigns: 1,
      maxAutoResponderRules: 3,
      maxImports: 100,
      accessibleMenus: ['dashboard', 'contacts'],
    });
    setOpen(true);
  };

  const openEdit = (tier: Tier) => {
    setEditingTier(tier);
    form.setFieldsValue({
      ...tier,
      price: tier.price ?? 0,
      description: tier.description ?? '',
      maxDevices: tier.maxDevices ?? tier.maxConnects,
      maxMessagesPerMonth: tier.maxMessagesPerMonth ?? tier.maxSends,
    });
    setOpen(true);
  };

  const saveTier = async () => {
    const values = await form.validateFields();
    const payload = {
      ...values,
      maxConnects: values.maxDevices,
      maxSends: values.maxMessagesPerMonth,
    };

    setSaving(true);
    try {
      if (editingTier?.id) {
        await apiClient.put(`/tiers/${editingTier.id}`, payload);
        message.success('Tier updated');
      } else {
        await apiClient.post('/tiers', payload);
        message.success('Tier created');
      }
      setOpen(false);
      fetchTiers();
    } catch (error: any) {
      message.error(error.response?.data?.message || error.response?.data || 'Failed to save tier');
    } finally {
      setSaving(false);
    }
  };

  const deleteTier = (tier: Tier) => {
    modal.confirm({
      title: `Delete ${tier.name}?`,
      content: 'Users assigned to this tier may be affected.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        await apiClient.delete(`/tiers/${tier.id}`);
        message.success('Tier deleted');
        fetchTiers();
      },
    });
  };

  const renderLimit = (value?: number | null) => {
    if (value == null || value < 0) {
      return <Tag color="green">Unlimited</Tag>;
    }
    return value.toLocaleString();
  };

  const columns: ColumnsType<Tier> = [
    {
      title: 'Tier',
      dataIndex: 'name',
      key: 'name',
      fixed: 'left',
      width: 180,
      render: (value) => <Typography.Text strong>{value}</Typography.Text>,
    },
    {
      title: 'Harga / Bulan',
      dataIndex: 'price',
      key: 'price',
      render: (price?: number | null) =>
        !price || price <= 0 ? (
          <Tag color="green">Gratis</Tag>
        ) : (
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            Rp {Number(price).toLocaleString('id-ID')}
          </span>
        ),
    },
    {
      title: 'Devices',
      dataIndex: 'maxDevices',
      key: 'maxDevices',
      render: (_, tier) => renderLimit(tier.maxDevices ?? tier.maxConnects),
    },
    {
      title: 'Contacts',
      dataIndex: 'maxContacts',
      key: 'maxContacts',
      render: renderLimit,
    },
    {
      title: 'Messages / Month',
      dataIndex: 'maxMessagesPerMonth',
      key: 'maxMessagesPerMonth',
      render: (_, tier) => renderLimit(tier.maxMessagesPerMonth ?? tier.maxSends),
    },
    {
      title: 'Active Campaigns',
      dataIndex: 'maxActiveCampaigns',
      key: 'maxActiveCampaigns',
      render: renderLimit,
    },
    {
      title: 'Auto-Responder',
      dataIndex: 'maxAutoResponderRules',
      key: 'maxAutoResponderRules',
      render: renderLimit,
    },
    {
      title: 'Menus',
      dataIndex: 'accessibleMenus',
      key: 'accessibleMenus',
      render: (menus?: string[]) => (
        <Space size={[4, 4]} wrap>
          {(menus || []).slice(0, 4).map((menu) => (
            <Tag key={menu}>{menu}</Tag>
          ))}
          {(menus || []).length > 4 && <Tag>+{(menus || []).length - 4}</Tag>}
        </Space>
      ),
    },
    {
      title: '',
      key: 'actions',
      fixed: 'right',
      width: 110,
      render: (_, tier) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(tier)} />
          <Button danger icon={<DeleteOutlined />} onClick={() => deleteTier(tier)} />
        </Space>
      ),
    },
  ];

  if (!isSuperAdmin) {
    return null;
  }

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950 p-1 sm:p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Typography.Title level={2} className="!mb-1">
              Tier Management
            </Typography.Title>
            <Typography.Text type="secondary">
              Configure feature limits and menu access for each subscription tier.
            </Typography.Text>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            New Tier
          </Button>
        </div>

        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={tiers}
          scroll={{ x: 1100 }}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={editingTier ? 'Edit Tier' : 'Create Tier'}
        open={open}
        onCancel={() => setOpen(false)}
        width={760}
        footer={[
          <Button key="cancel" icon={<CloseOutlined />} onClick={() => setOpen(false)}>
            Cancel
          </Button>,
          <Button key="save" type="primary" loading={saving} icon={<SaveOutlined />} onClick={saveTier}>
            Save
          </Button>,
        ]}
      >
        <Form form={form} layout="vertical" className="pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item name="name" label="Tier Name" rules={[{ required: true, message: 'Tier name is required' }]}>
              <Input placeholder="Free, Starter, Pro, Business" />
            </Form.Item>
            <Form.Item
              name="price"
              label="Harga Paket (Rp / Bulan)"
              tooltip="Isi 0 untuk paket gratis"
              rules={[{ required: true, message: 'Harga wajib diisi' }]}
            >
              <InputNumber<number>
                className="w-full"
                min={0}
                step={10000}
                formatter={(val) => `Rp ${val ?? 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
                parser={(val) => Number((val || '').replace(/Rp\s?|(\.*)/g, '')) || 0}
              />
            </Form.Item>
          </div>
          <Form.Item name="description" label="Deskripsi Paket (Opsional)">
            <Input placeholder="Cocok untuk UMKM & bisnis berkembang..." />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            {limitFields.map((field) => (
              <Form.Item
                key={field.name}
                name={field.name}
                label={field.label}
                tooltip="Use -1 for unlimited"
                rules={[{ required: true, message: 'Limit is required' }]}
              >
                <InputNumber className="w-full" min={-1} />
              </Form.Item>
            ))}
          </div>

          <Form.Item name="accessibleMenus" label="Accessible Menus">
            <Select
              mode="multiple"
              allowClear
              options={menuOptions.map((menu) => ({ label: menu, value: menu }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
