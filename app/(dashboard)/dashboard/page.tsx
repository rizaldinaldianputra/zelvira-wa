'use client';

import React from 'react';
import { Row, Col, Card, Statistic, Tag, Typography, Progress, Table, Button } from 'antd';
import {
  ContactsOutlined,
  NotificationOutlined,
  SendOutlined,
  CloseCircleOutlined,
  ScheduleOutlined,
  WhatsAppOutlined,
  ArrowRightOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

const { Title, Text } = Typography;
import { apiClient } from '@/lib/axios';

// Fetch real dashboard stats from the new backend API
const fetchDashboardStats = async () => {
  try {
    const res = await apiClient.get('/v1/dashboard/stats');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch dashboard stats', error);
    return {
      totalContacts: 0,
      totalCampaigns: 0,
      messagesSentToday: 0,
      failedMessages: 0,
      activeSchedules: 0,
      waStatus: 'disconnected',
      recentCampaigns: []
    };
  }
};

export default function DashboardPage() {
  const router = useRouter();
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
  });

  const columns = [
    {
      title: <span className="font-semibold text-white">Campaign Name</span>,
      dataIndex: 'name',
      key: 'name',
      className: 'font-semibold text-slate-800 dark:text-slate-200',
    },
    {
      title: <span className="font-semibold text-white">Type</span>,
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="green">{type}</Tag>
    },
    {
      title: <span className="font-semibold text-white">Progress</span>,
      key: 'progress',
      render: (_: any, record: any) => {
        const percent = record.total > 0 ? Math.round((record.sent / record.total) * 100) : 0;
        return (
          <div className="w-full max-w-xs">
            <div className="flex justify-between mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{record.sent} / {record.total} Sent</span>
              <span>{percent}%</span>
            </div>
            <Progress percent={percent} size="small" strokeColor={{ '0%': '#16a34a', '100%': '#10b981' }} showInfo={false} />
          </div>
        );
      }
    },
    {
      title: <span className="font-semibold text-white">Status</span>,
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          running: 'processing',
          completed: 'success',
          scheduled: 'warning',
        };
        return <Tag color={colors[status] || 'default'} className="capitalize font-medium px-2 py-0.5 rounded">{status}</Tag>;
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">Broadcast Dashboard</Title>
          <Text className="text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">WhatsApp Campaign Overview</Text>
        </div>
        <div className="flex items-center gap-3">
          <Tag
            icon={<WhatsAppOutlined />}
            className={`text-sm px-4 py-1.5 rounded-full shadow-sm font-medium border-0 flex items-center gap-1.5 transition-colors duration-300 ${stats?.waStatus === 'connected'
              ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400'
              : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400'
              }`}
          >
            {stats?.waStatus === 'connected' ? 'WhatsApp Connected' : 'WhatsApp Disconnected'}
          </Tag>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/campaigns/create')}
            className="btn-primary-gradient !h-10 !rounded-xl font-bold shadow-md hover:shadow-lg flex items-center"
          >
            New Campaign
          </Button>
        </div>
      </div>

      {/* Harmonized, Non-Clashing Gradient Cards */}
      <Row gutter={[20, 20]}>
        <Col xs={24} sm={12} lg={8}>
          <div className="shadow-md rounded-2xl bg-gradient-to-br from-emerald-600 to-green-600 text-white p-6 overflow-hidden relative min-h-[120px] flex items-center transition-all duration-300 hover:scale-[1.02]">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/15 text-7xl pointer-events-none">
              <ContactsOutlined />
            </div>
            <div className="w-full">
              <span className="font-semibold text-emerald-100 uppercase tracking-wide text-xs">Total Contacts</span>
              <div className="text-3xl font-extrabold mt-1">{isLoading ? '...' : stats?.totalContacts?.toLocaleString()}</div>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <div className="shadow-md rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white p-6 overflow-hidden relative min-h-[120px] flex items-center transition-all duration-300 hover:scale-[1.02]">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/15 text-7xl pointer-events-none">
              <NotificationOutlined />
            </div>
            <div className="w-full">
              <span className="font-semibold text-teal-100 uppercase tracking-wide text-xs">Total Campaigns</span>
              <div className="text-3xl font-extrabold mt-1">{isLoading ? '...' : stats?.totalCampaigns}</div>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <div className="shadow-md rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-6 overflow-hidden relative min-h-[120px] flex items-center transition-all duration-300 hover:scale-[1.02]">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/15 text-7xl pointer-events-none">
              <SendOutlined />
            </div>
            <div className="w-full">
              <span className="font-semibold text-emerald-100 uppercase tracking-wide text-xs">Messages Sent Today</span>
              <div className="text-3xl font-extrabold mt-1">{isLoading ? '...' : stats?.messagesSentToday}</div>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={12}>
          <div className="shadow-md rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white p-6 overflow-hidden relative min-h-[120px] flex items-center transition-all duration-300 hover:scale-[1.02]">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/15 text-7xl pointer-events-none">
              <CloseCircleOutlined />
            </div>
            <div className="w-full">
              <span className="font-semibold text-rose-100 uppercase tracking-wide text-xs">Failed Messages</span>
              <div className="text-3xl font-extrabold mt-1">{isLoading ? '...' : stats?.failedMessages}</div>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={12}>
          <div className="shadow-md rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white p-6 overflow-hidden relative min-h-[120px] flex items-center transition-all duration-300 hover:scale-[1.02]">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/15 text-7xl pointer-events-none">
              <ScheduleOutlined />
            </div>
            <div className="w-full">
              <span className="font-semibold text-amber-100 uppercase tracking-wide text-xs">Active Schedules</span>
              <div className="text-3xl font-extrabold mt-1">{isLoading ? '...' : stats?.activeSchedules}</div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Recent Activity Table */}
      <Card
        className="shadow-sm border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 transition-colors duration-300"
        styles={{ body: { padding: '24px' } }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Recent Broadcasts</h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium">Monitoring your latest message performance</p>
          </div>
          <Button type="link" onClick={() => router.push('/campaigns')} className="!px-0 sm:!px-2 font-semibold !text-emerald-600 dark:!text-emerald-400 flex items-center gap-1">
            View All Campaigns <ArrowRightOutlined className="text-xs" />
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={stats?.recentCampaigns}
          rowKey="id"
          pagination={false}
          loading={isLoading}
          scroll={{ x: 650 }}
          className="border-none [&_.ant-table-thead_th]:!text-white"
        />
      </Card>
    </div>
  );
}
