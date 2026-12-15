"use client";

import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Space, message, Switch, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { apiClient as axiosInstance } from '@/lib/axios';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/auth.store';

const { Title, Paragraph } = Typography;

interface Device {
  id: number;
  name: string;
  sessionId: string;
  phoneNumber: string | null;
  status: string;
  isDefault: boolean;
  createdAt: string;
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'ROLE_SUPER_ADMIN';

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/v1/devices');
      setDevices(res.data);
    } catch (err) {
      message.error('Failed to load devices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async (id: number) => {
    try {
      await axiosInstance.delete(`/v1/devices/${id}`);
      message.success('Device deleted');
      fetchDevices();
    } catch (err) {
      message.error('Failed to delete device');
    }
  };

  const handleSetDefault = async (id: number, isDefault: boolean) => {
    try {
      await axiosInstance.put(`/v1/devices/${id}`, { isDefault });
      message.success('Default device updated');
      fetchDevices();
    } catch (err) {
      message.error('Failed to update default status');
    }
  };

  const handleSetRole = async (id: number, field: string, value: boolean) => {
    try {
      await axiosInstance.put(`/v1/devices/${id}`, { [field]: value });
      message.success('Device role updated');
      fetchDevices();
    } catch (err) {
      message.error('Failed to update device role');
    }
  };

  const columns: any[] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Session ID',
      dataIndex: 'sessionId',
      key: 'sessionId',
    },
    {
      title: 'Phone Number',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (text: string) => text || 'N/A',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'READY' ? 'success' : status === 'QR' ? 'warning' : 'error'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Default Sender',
      key: 'isDefault',
      render: (text: any, record: Device) => (
        <Switch
          checked={record.isDefault}
          onChange={(checked) => handleSetDefault(record.id, checked)}
        />
      ),
    },
  ];

  if (isSuperAdmin) {
    columns.push(
      {
        title: 'OTP Sender',
        key: 'isOtpSender',
        render: (text: any, record: any) => (
          <Switch
            checked={record.isOtpSender}
            onChange={(checked) => handleSetRole(record.id, 'isOtpSender', checked)}
          />
        ),
      },
      {
        title: 'Resender',
        key: 'isResender',
        render: (text: any, record: any) => (
          <Switch
            checked={record.isResender}
            onChange={(checked) => handleSetRole(record.id, 'isResender', checked)}
          />
        ),
      }
    );
  }

  columns.push({
    title: 'Actions',
    key: 'actions',
    render: (text: any, record: Device) => (
      <Space>
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record.id)}
        />
      </Space>
    ),
  });

  return (
    <div className="p-1 sm:p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Devices</h1>
          <p className="text-gray-500">Manage your WhatsApp sessions</p>
        </div>
        <Space wrap className="w-full sm:w-auto">
          <Button icon={<ReloadOutlined />} onClick={fetchDevices}>Refresh</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => router.push('/devices/create')}>
            Add Device
          </Button>
        </Space>
      </div>

      <div className="grid grid-cols-1 gap-6 mb-6">
        <Table
          dataSource={devices}
          columns={columns}
          rowKey="id"
          loading={loading}
          scroll={{ x: 700 }}
          className="bg-white dark:bg-slate-800 rounded-lg shadow"
          pagination={{ pageSize: 10 }}
        />
      </div>
    </div>
  );
}
