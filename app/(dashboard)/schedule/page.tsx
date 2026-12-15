'use client';

import React from 'react';
import { Table, Card, Typography, Tag, Space, Button, message, Upload, Dropdown } from 'antd';
import { ClockCircleOutlined, DeleteOutlined, PauseCircleOutlined, EyeOutlined, FilterOutlined, DownloadOutlined, UploadOutlined, SyncOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

const { Title, Text } = Typography;

// Mock interfaces
interface Schedule {
  id: string;
  campaignName: string;
  targetCount: number;
  scheduledTime: string;
  status: string; // 'pending' | 'cancelled'
}

import { useRouter } from 'next/navigation';
import { useGroups } from '@/hooks/useGroups';

export default function SchedulePage() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data: groups } = useGroups();
  const { data: allCampaigns, isLoading, refetch } = useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const res = await apiClient.get('/v1/campaigns');
      return res.data;
    },
  });

  const scheduledCampaigns = allCampaigns?.filter((c: any) => c.status === 'scheduled') || [];

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/v1/campaigns/${id}`);
      message.success('Scheduled campaign deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    } catch {
      message.error('Failed to delete schedule');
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
      title: 'Target Audience',
      dataIndex: 'targetType',
      key: 'targetType',
      render: (type: string) => {
        if (type === 'all') return <span className="capitalize text-gray-600 font-medium">All Contacts</span>;
        const group = groups?.find((g: any) => g.id.toString() === type);
        return <span className="capitalize text-gray-600 font-medium">{group ? group.name : type}</span>;
      }
    },
    {
      title: 'Scheduled Time',
      dataIndex: 'scheduledTime',
      key: 'scheduledTime',
      render: (time: string) => (
        <span className="flex items-center gap-2">
          <ClockCircleOutlined className="text-orange-500" />
          {time || 'Menunggu Waktu'}
        </span>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'scheduled' ? 'warning' : 'default'} className="capitalize">
          {status}
        </Tag>
      )
    },
    {
      title: 'Progress',
      key: 'progress',
      render: (_: any, record: any) => {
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
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="text" icon={<EyeOutlined className="text-blue-500 text-lg" />} onClick={() => router.push(`/campaigns/edit?id=${record.id}`)} />
          <Button type="text" danger icon={<DeleteOutlined className="text-lg" />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-bold text-gray-800 dark:text-white tracking-tight">Scheduled Campaigns</Title>
          <Text className="text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">Manage your future broadcasts</Text>
        </div>
        <Space wrap className="w-full sm:w-auto">
          <Dropdown menu={{
            items: [
              { key: 'all', label: 'All Schedules' },
              { key: 'active', label: 'Active Schedules' },
              { key: 'completed', label: 'Completed Schedules' }
            ]
          }} placement="bottomRight">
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
        </Space>
      </div>

      <Card className="shadow-sm rounded-xl border-gray-100" styles={{ body: { padding: '16px' } }}>
        <Table
          columns={columns}
          dataSource={scheduledCampaigns}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 10, className: 'mt-4' }}
          scroll={{ x: 700 }}
          className="border-none"
        />
      </Card>
    </div>
  );
}
