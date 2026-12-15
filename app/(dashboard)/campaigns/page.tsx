'use client';

import React, { useState } from 'react';
import { Table, Button, Space, Card, Typography, Tag, Upload, Dropdown, App, Popconfirm, Modal, Segmented } from 'antd';
import {
  PlusOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FilterOutlined,
  DownloadOutlined,
  UploadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  SyncOutlined,
  RedoOutlined,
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
  failedCount?: number;
  totalCount: number;
  createdAt: string;
}

interface CampaignLogItem {
  id: number;
  campaignId: number;
  contactId?: number;
  contactName?: string;
  phoneNumber: string;
  messageText?: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  errorMessage?: string;
  sentAt?: string;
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

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailCampaign, setDetailCampaign] = useState<Campaign | null>(null);
  const [campaignLogs, setCampaignLogs] = useState<CampaignLogItem[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logStatusFilter, setLogStatusFilter] = useState<string>('ALL');
  const [resendingLogId, setResendingLogId] = useState<number | null>(null);
  const [resendingAll, setResendingAll] = useState(false);

  const loadCampaignLogs = async (campaignId: string) => {
    setLoadingLogs(true);
    try {
      const res = await apiClient.get(`/v1/campaigns/${campaignId}/logs`);
      setCampaignLogs(res.data || []);
    } catch {
      message.error('Gagal mengambil log pengiriman campaign');
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleOpenDetail = (campaign: Campaign) => {
    setDetailCampaign(campaign);
    setLogStatusFilter('ALL');
    setDetailModalOpen(true);
    loadCampaignLogs(campaign.id);
  };

  const handleResendOne = async (logId: number) => {
    if (!detailCampaign) return;
    setResendingLogId(logId);
    try {
      const res = await apiClient.post(`/v1/campaigns/${detailCampaign.id}/logs/${logId}/resend`);
      const updated: CampaignLogItem = res.data;
      setCampaignLogs((prev) => prev.map((l) => (l.id === logId ? updated : l)));
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      if (updated.status === 'SENT') {
        message.success(`Pesan ke ${updated.phoneNumber} berhasil dikirim ulang!`);
      } else {
        message.error(`Gagal kirim ulang: ${updated.errorMessage || 'Error tidak diketahui'}`);
      }
    } catch {
      message.error('Gagal mengirim ulang pesan');
    } finally {
      setResendingLogId(null);
    }
  };

  const handleResendAllFailed = async () => {
    if (!detailCampaign) return;
    setResendingAll(true);
    try {
      const res = await apiClient.post(`/v1/campaigns/${detailCampaign.id}/resend-failed`);
      const { succeeded = 0, failed = 0 } = res.data || {};
      await loadCampaignLogs(detailCampaign.id);
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      message.info(`Resend selesai: ${succeeded} berhasil, ${failed} masih gagal.`);
    } catch {
      message.error('Gagal memproses resend pesan gagal');
    } finally {
      setResendingAll(false);
    }
  };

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
        const failed = record.failedCount || 0;
        const pending = Math.max(0, (record.totalCount || 0) - (record.sentCount || 0) - failed);
        return (
          <div className="flex flex-col">
            <span className="text-emerald-600 font-semibold text-xs">{record.sentCount} Terkirim</span>
            <span className="text-red-500 font-medium text-xs">{failed} Gagal</span>
            <span className="text-gray-500 font-medium text-xs">{pending} Menunggu</span>
            <span className="text-gray-800 dark:text-gray-200 font-bold text-xs mt-1">Total: {record.totalCount}</span>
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
          <Button
            type="text"
            icon={<EyeOutlined className="text-emerald-600 text-lg" />}
            onClick={() => handleOpenDetail(record)}
            title="Detail & Log Pengiriman"
          />
          <Button
            type="text"
            icon={<EditOutlined className="text-blue-500 text-lg" />}
            onClick={() => router.push(`/campaigns/edit?id=${record.id}`)}
            title="Edit Campaign"
          />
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

      <Modal
        title={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pr-6">
            <div>
              <div className="font-bold text-base">
                Detail & Log Pengiriman: <span className="text-emerald-600">{detailCampaign?.name}</span>
              </div>
              <div className="text-xs text-gray-400 font-normal">
                Pantau penerima yang sudah terkirim, menunggu, atau gagal beserta tombol kirim ulang
              </div>
            </div>
          </div>
        }
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={null}
        width={820}
      >
        {(() => {
          const sentTotal = campaignLogs.filter((l) => l.status === 'SENT').length;
          const failedTotal = campaignLogs.filter((l) => l.status === 'FAILED').length;
          const pendingTotal = campaignLogs.filter((l) => l.status === 'PENDING').length;
          const filteredLogs = campaignLogs.filter((l) =>
            logStatusFilter === 'ALL' ? true : l.status === logStatusFilter
          );

          return (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700">
                  <div className="text-xs text-gray-500">Total Target</div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white">{campaignLogs.length}</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800">
                  <div className="text-xs text-emerald-700 dark:text-emerald-300">Terkirim</div>
                  <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{sentTotal}</div>
                </div>
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-800">
                  <div className="text-xs text-red-700 dark:text-red-300">Gagal</div>
                  <div className="text-lg font-bold text-red-700 dark:text-red-300">{failedTotal}</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-800">
                  <div className="text-xs text-amber-700 dark:text-amber-300">Menunggu</div>
                  <div className="text-lg font-bold text-amber-700 dark:text-amber-300">{pendingTotal}</div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <Segmented
                  value={logStatusFilter}
                  onChange={(val) => setLogStatusFilter(String(val))}
                  options={[
                    { label: `Semua (${campaignLogs.length})`, value: 'ALL' },
                    { label: `Terkirim (${sentTotal})`, value: 'SENT' },
                    { label: `Gagal (${failedTotal})`, value: 'FAILED' },
                    { label: `Menunggu (${pendingTotal})`, value: 'PENDING' },
                  ]}
                />
                <Space wrap>
                  <Button
                    icon={<SyncOutlined spin={loadingLogs} />}
                    onClick={() => detailCampaign && loadCampaignLogs(detailCampaign.id)}
                    size="small"
                  >
                    Refresh
                  </Button>
                  {failedTotal > 0 && (
                    <Button
                      type="primary"
                      danger
                      size="small"
                      icon={<RedoOutlined />}
                      loading={resendingAll}
                      onClick={handleResendAllFailed}
                    >
                      Resend Semua Gagal ({failedTotal})
                    </Button>
                  )}
                </Space>
              </div>

              <Table
                rowKey="id"
                loading={loadingLogs}
                dataSource={filteredLogs}
                pagination={{ pageSize: 8 }}
                scroll={{ x: 620 }}
                size="small"
                columns={[
                  {
                    title: 'Penerima',
                    key: 'recipient',
                    render: (_: any, log: CampaignLogItem) => (
                      <div>
                        <div className="font-semibold text-gray-800 dark:text-gray-200">
                          {log.contactName || '-'}
                        </div>
                        <div className="text-xs text-gray-400 font-mono">{log.phoneNumber}</div>
                      </div>
                    ),
                  },
                  {
                    title: 'Status',
                    dataIndex: 'status',
                    key: 'status',
                    render: (st: string) => {
                      if (st === 'SENT') return <Tag icon={<CheckCircleOutlined />} color="success">Terkirim</Tag>;
                      if (st === 'FAILED') return <Tag icon={<CloseCircleOutlined />} color="error">Gagal</Tag>;
                      return <Tag icon={<ClockCircleOutlined />} color="warning">Menunggu</Tag>;
                    },
                  },
                  {
                    title: 'Waktu / Keterangan',
                    key: 'info',
                    render: (_: any, log: CampaignLogItem) => (
                      <div className="text-xs max-w-[240px]">
                        {log.status === 'SENT' && log.sentAt && (
                          <span className="text-gray-500">
                            {new Date(log.sentAt).toLocaleString('id-ID')}
                          </span>
                        )}
                        {log.status === 'FAILED' && (
                          <span className="text-red-500 break-words">
                            {log.errorMessage || 'Pengiriman gagal'}
                          </span>
                        )}
                        {log.status === 'PENDING' && (
                          <span className="text-gray-400">Belum dikirim</span>
                        )}
                      </div>
                    ),
                  },
                  {
                    title: 'Aksi',
                    key: 'action',
                    render: (_: any, log: CampaignLogItem) =>
                      log.status !== 'SENT' ? (
                        <Button
                          size="small"
                          type="primary"
                          ghost
                          icon={<RedoOutlined />}
                          loading={resendingLogId === log.id}
                          onClick={() => handleResendOne(log.id)}
                        >
                          Resend
                        </Button>
                      ) : (
                        <span className="text-xs text-emerald-600 font-medium">Selesai</span>
                      ),
                  },
                ]}
              />
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
