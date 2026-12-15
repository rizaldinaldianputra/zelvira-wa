'use client';

import React from 'react';
import { Table, Button, Space, Card, Typography, Tag, Upload, Dropdown, App, Popconfirm } from 'antd';
import {
  PlusOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  FilterOutlined,
  DownloadOutlined,
  UploadOutlined,
  EyeOutlined,
  DeleteOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/axios';
import { useGroups } from '@/hooks/useGroups';

const { Title, Text } = Typography;

// Mock interfaces
interface Campaign {
  id: string;
  name: string;
  targetType: string;
  status: string; // 'draft' | 'scheduled' | 'running' | 'completed'
  sentCount: number;
  totalCount: number;
  createdAt: string;
}

// API functions
const fetchCampaigns = async (): Promise<Campaign[]> => {
  const response = await apiClient.get('/v1/campaigns');
  return response.data;
};

export default function CampaignsPage() {
  const router = useRouter();
  const { message } = App.useApp();

  const queryClient = useQueryClient();
  const { data: groups } = useGroups();
  const { data: campaigns, isLoading, refetch } = useQuery({
    queryKey: ['campaigns'],
    queryFn: fetchCampaigns,
  });

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await apiClient.put(`/v1/campaigns/${id}`, { status: newStatus });
      message.success(`Campaign status updated to ${newStatus}`);
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    } catch {
      message.error('Failed to update campaign status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/v1/campaigns/${id}`);
      message.success('Campaign deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    } catch {
      message.error('Failed to delete campaign');
    }
  };

  const renderStatus = (status: string) => {
    switch (status) {
      case 'running': return <Tag icon={<PlayCircleOutlined />} color="processing">Running</Tag>;
      case 'completed': return <Tag icon={<CheckCircleOutlined />} color="success">Completed</Tag>;
      case 'scheduled': return <Tag icon={<ClockCircleOutlined />} color="warning">Scheduled</Tag>;
      case 'paused': return <Tag icon={<PauseCircleOutlined />} color="orange">Paused</Tag>;
      default: return <Tag color="default">{status}</Tag>;
    }
  };

  const columns = [
    {
      title: 'Campaign Name',
      dataIndex: 'name',
      key: 'name',
      className: 'font-semibold text-gray-800',
    },
    {
      title: 'Target',
      dataIndex: 'targetType',
      key: 'targetType',
      render: (type: string) => {
        if (type === 'all') return <span className="capitalize text-gray-600 font-medium">All Contacts</span>;
        const group = groups?.find((g: any) => g.id.toString() === type);
        return <span className="capitalize text-gray-600 font-medium">{group ? group.name : type}</span>;
      }
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: renderStatus,
    },
    {
      title: 'Progress',
      key: 'progress',
      render: (_: any, record: Campaign) => {
        const pending = record.totalCount - record.sentCount;
        return (
          <div className="flex flex-col">
            <span className="text-emerald-600 font-semibold text-xs">{record.sentCount} Terkirim</span>
            <span className="text-orange-500 font-medium text-xs">0 Gagal</span>
            <span className="text-gray-500 font-medium text-xs">{pending > 0 ? pending : 0} Menunggu</span>
            <span className="text-gray-800 font-bold text-xs mt-1">Total: {record.totalCount}</span>
          </div>
        );
      }
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      className: 'text-gray-500 font-medium',
      render: (dateStr: string) => {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return date.toLocaleDateString('id-ID', {
          day: 'numeric', month: 'short', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        });
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Campaign) => (
        <Space size="middle">
          {record.status === 'running' && (
            <Button 
              type="text" 
              icon={<PauseCircleOutlined className="text-orange-500 text-lg" />} 
              onClick={() => handleUpdateStatus(record.id, 'paused')} 
            />
          )}
          {(record.status === 'scheduled' || record.status === 'paused') && (
            <Button 
              type="text" 
              icon={<PlayCircleOutlined className="text-emerald-500 text-lg" />} 
              onClick={() => handleUpdateStatus(record.id, 'running')} 
            />
          )}
          <Button type="text" icon={<EyeOutlined className="text-blue-500 text-lg" />} onClick={() => router.push(`/campaigns/edit?id=${record.id}`)} />
          <Popconfirm
            title="Delete Campaign"
            description="Are you sure you want to delete this campaign?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined className="text-red-500 text-lg" />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">Campaigns</Title>
          <Text className="text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">Broadcast messages to your audience</Text>
        </div>
        <Space wrap className="w-full sm:w-auto">
          <Dropdown menu={{ items: [
            { key: 'all', label: 'All Campaigns' },
            { key: 'running', label: 'Running Campaigns' },
            { key: 'completed', label: 'Completed Campaigns' },
            { key: 'scheduled', label: 'Scheduled Campaigns' }
          ]}} placement="bottomRight">
            <Button icon={<FilterOutlined />} size="large" className="btn-filter-gradient !h-10 !rounded-xl font-bold shadow-sm">Filter</Button>
          </Dropdown>
          <Dropdown menu={{
            items: [
              { key: 'export', icon: <DownloadOutlined />, label: 'Export' },
              {
                key: 'import', label: (
                  <Upload showUploadList={false} customRequest={() => message.success('Import started')}>
                    <div className="flex items-center gap-2"><UploadOutlined /> Import CSV/XLSX</div>
                  </Upload>
                )
              }
            ]
          }} placement="bottomRight">
            <Button size="large" className="btn-export-gradient !h-10 !rounded-xl font-bold shadow-sm">Data / Export</Button>
          </Dropdown>
          <Button 
            size="large" 
            icon={<SyncOutlined />} 
            onClick={() => refetch()} 
            className="!h-10 !rounded-xl font-medium text-gray-700 bg-white border-gray-200 shadow-sm"
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/campaigns/create')}
            size="large"
            className="btn-primary-gradient !h-10 !rounded-xl font-bold shadow-md hover:shadow-lg"
          >
            New Campaign
          </Button>
        </Space>
      </div>

      <Card className="shadow-sm rounded-2xl border-gray-100 overflow-hidden" styles={{ body: { padding: '16px' } }}>
        <Table
          columns={columns}
          dataSource={campaigns}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 10, className: 'mt-4' }}
          scroll={{ x: 800 }}
          className="border-none"
        />
      </Card>
    </div>
  );
}
