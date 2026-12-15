'use client';

import React, { useState } from 'react';
import {
  Table, Card, Typography, Tag, Input, Select, Space,
  Button, Tooltip, Badge, Statistic, Row, Col, Modal
} from 'antd';
import {
  SearchOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  DownloadOutlined,
  MessageOutlined,
} from '@ant-design/icons';
import { useLogs, MessageLog } from '../../../hooks/useLogs';

const { Title, Text } = Typography;

// ─── Status & Direction helpers ──────────────────────────────────────────────

function StatusTag({ status }: { status: MessageLog['status'] }) {
  switch (status) {
    case 'SENT':
      return <Tag icon={<CheckCircleOutlined />} color="success" className="font-semibold">Terkirim</Tag>;
    case 'FAILED':
      return <Tag icon={<CloseCircleOutlined />} color="error" className="font-semibold">Gagal</Tag>;
    case 'PENDING':
      return <Tag icon={<SyncOutlined spin />} color="processing" className="font-semibold">Pending</Tag>;
    case 'RECEIVED':
      return <Tag icon={<ArrowDownOutlined />} color="cyan" className="font-semibold">Diterima</Tag>;
    default:
      return <Tag>{status}</Tag>;
  }
}

function DirectionTag({ direction }: { direction: 'IN' | 'OUT' }) {
  return direction === 'OUT'
    ? <Tag icon={<ArrowUpOutlined />} color="blue">Keluar</Tag>
    : <Tag icon={<ArrowDownOutlined />} color="purple">Masuk</Tag>;
}

// ─── Format datetime ──────────────────────────────────────────────────────────

function formatDateTime(iso: string) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  } catch {
    return iso;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function LogsPage() {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [directionFilter, setDirectionFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<MessageLog | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const { data: logs = [], isLoading, refetch, isFetching } = useLogs(
    statusFilter !== 'all' ? statusFilter : undefined,
    directionFilter !== 'all' ? directionFilter : undefined,
  );

  // Client-side search by number or content
  const filtered = logs.filter(log => {
    if (!searchText) return true;
    const q = searchText.toLowerCase();
    return (
      log.targetNumber?.toLowerCase().includes(q) ||
      log.messageContent?.toLowerCase().includes(q) ||
      log.sourceLabel?.toLowerCase().includes(q)
    );
  });

  // Stats summary
  const sent = logs.filter(l => l.status === 'SENT').length;
  const failed = logs.filter(l => l.status === 'FAILED').length;
  const pending = logs.filter(l => l.status === 'PENDING').length;
  const received = logs.filter(l => l.status === 'RECEIVED').length;

  const columns = [
    {
      title: 'Arah',
      dataIndex: 'direction',
      key: 'direction',
      width: 90,
      render: (dir: 'IN' | 'OUT') => <DirectionTag direction={dir} />,
    },
    {
      title: 'Nomor',
      dataIndex: 'targetNumber',
      key: 'targetNumber',
      render: (num: string) => (
        <span className="font-mono text-sm text-slate-700 dark:text-slate-300">
          {num?.replace('@c.us', '') || '-'}
        </span>
      ),
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value: any, record: MessageLog) =>
        record.targetNumber?.includes(String(value)) ||
        record.messageContent?.toLowerCase().includes(String(value).toLowerCase()),
    },
    {
      title: 'Isi Pesan',
      dataIndex: 'messageContent',
      key: 'messageContent',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className="text-slate-600 dark:text-slate-400 italic">
            {text ? `"${text.length > 60 ? text.substring(0, 60) + '…' : text}"` : '-'}
          </span>
        </Tooltip>
      ),
    },
    {
      title: 'Sumber',
      dataIndex: 'sourceLabel',
      key: 'sourceLabel',
      width: 140,
      render: (label: string) => (
        <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-1 rounded-md font-medium">
          {label || 'Manual Chat'}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: MessageLog['status']) => <StatusTag status={status} />,
    },
    {
      title: 'Waktu Kirim',
      dataIndex: 'sentAt',
      key: 'sentAt',
      width: 175,
      render: (t: string) => (
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono whitespace-nowrap">
          {formatDateTime(t)}
        </span>
      ),
      sorter: (a: MessageLog, b: MessageLog) =>
        new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime(),
      defaultSortOrder: 'descend' as const,
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_: any, record: MessageLog) => (
        <Tooltip title="Lihat Detail">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined className="text-indigo-500" />}
            onClick={() => { setSelectedLog(record); setDetailOpen(true); }}
          />
        </Tooltip>
      ),
    },
  ];

  // Export as CSV
  const handleExport = () => {
    const headers = ['ID', 'Arah', 'Nomor', 'Isi Pesan', 'Status', 'Sumber', 'Error', 'Waktu Kirim'];
    const rows = filtered.map(l => [
      l.id, l.direction, l.targetNumber?.replace('@c.us', ''),
      `"${(l.messageContent || '').replace(/"/g, '""')}"`,
      l.status, l.sourceLabel, l.errorReason || '', formatDateTime(l.sentAt)
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `delivery-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">
            Delivery Logs
          </Title>
          <Text className="text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">
            Rekam jejak setiap pesan WhatsApp — terkirim, pending, atau gagal
          </Text>
        </div>
        <Space wrap>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleExport}
            size="large"
            className="!rounded-xl font-bold shadow-sm border-slate-200 dark:border-slate-700"
          >
            Export CSV
          </Button>
          <Button
            icon={<SyncOutlined spin={isFetching} />}
            onClick={() => refetch()}
            size="large"
            className="!rounded-xl font-bold shadow-sm border-slate-200 dark:border-slate-700"
          >
            Refresh
          </Button>
        </Space>
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]}>
        {[
          {
            label: 'Total Logs',
            value: logs.length,
            bg: 'bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600',
            icon: <MessageOutlined className="text-white opacity-80 text-3xl" />
          },
          {
            label: 'Terkirim',
            value: sent,
            bg: 'bg-gradient-to-br from-blue-600 to-indigo-600',
            icon: <CheckCircleOutlined className="text-white opacity-80 text-3xl" />
          },
          {
            label: 'Gagal',
            value: failed,
            bg: 'bg-gradient-to-br from-indigo-500 to-purple-600',
            icon: <CloseCircleOutlined className="text-white opacity-80 text-3xl" />
          },
          {
            label: 'Diterima (IN)',
            value: received,
            bg: 'bg-gradient-to-br from-purple-500 to-violet-600',
            icon: <ArrowDownOutlined className="text-white opacity-80 text-3xl" />
          },
        ].map(stat => (
          <Col xs={12} md={6} key={stat.label}>
            <div className={`shadow-md rounded-2xl text-white p-4 sm:p-6 overflow-hidden relative min-h-[108px] sm:min-h-[120px] flex items-center transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${stat.bg}`}>
              <div className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-white/15 text-5xl sm:text-7xl pointer-events-none">
                {stat.icon}
              </div>
              <div className="w-full relative z-10">
                <span className="font-semibold text-white/80 uppercase tracking-wide text-[11px] sm:text-xs">
                  {stat.label}
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold mt-1 text-white">{stat.value}</div>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Filters + Table */}
      <Card className="shadow-sm rounded-2xl border-gray-100 dark:border-slate-800" styles={{ body: { padding: '16px' } }}>
        <div className="flex flex-wrap gap-3 mb-4">
          <Input
            placeholder="Cari nomor, isi pesan..."
            prefix={<SearchOutlined className="text-gray-400" />}
            onChange={e => setSearchText(e.target.value)}
            className="w-full sm:max-w-xs rounded-xl"
            size="large"
            allowClear
          />
          <Select
            defaultValue="all"
            size="large"
            className="w-full sm:w-44"
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: 'Semua Status' },
              { value: 'SENT', label: '✅ Terkirim' },
              { value: 'FAILED', label: '❌ Gagal' },
              { value: 'PENDING', label: '⏳ Pending' },
              { value: 'RECEIVED', label: '📥 Diterima' },
            ]}
          />
          <Select
            defaultValue="all"
            size="large"
            className="w-full sm:w-40"
            onChange={setDirectionFilter}
            options={[
              { value: 'all', label: 'Semua Arah' },
              { value: 'OUT', label: '↑ Keluar' },
              { value: 'IN', label: '↓ Masuk' },
            ]}
          />
          {isFetching && (
            <div className="flex items-center gap-2 text-indigo-500 text-sm font-medium">
              <SyncOutlined spin />
              <span>Memperbarui...</span>
            </div>
          )}
        </div>

        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 15, className: 'mt-4', showSizeChanger: true }}
          className="border-none"
          scroll={{ x: 800 }}
          rowClassName={(record) =>
            record.status === 'FAILED'
              ? 'bg-red-50/50 dark:bg-red-900/10 hover:!bg-red-50 dark:hover:!bg-red-900/20'
              : ''
          }
          locale={{
            emptyText: (
              <div className="py-12 flex flex-col items-center gap-2 text-slate-400">
                <MessageOutlined className="text-4xl" />
                <p className="font-medium">Belum ada log pesan</p>
                <p className="text-xs">Log akan muncul otomatis saat ada pesan terkirim atau masuk</p>
              </div>
            )
          }}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <InfoCircleOutlined className="text-indigo-500" />
            <span className="font-bold">Detail Log Pesan</span>
          </div>
        }
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDetailOpen(false)}>Tutup</Button>
        ]}
        centered
      >
        {selectedLog && (
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">ID Log</p>
                <p className="font-mono font-bold text-slate-700 dark:text-slate-200">#{selectedLog.id}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Arah</p>
                <DirectionTag direction={selectedLog.direction} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Nomor</p>
                <p className="font-mono text-sm text-slate-700 dark:text-slate-200">
                  {selectedLog.targetNumber?.replace('@c.us', '')}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Status</p>
                <StatusTag status={selectedLog.status} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Sumber</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{selectedLog.sourceLabel || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Waktu Kirim</p>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-mono">
                  {formatDateTime(selectedLog.sentAt)}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Isi Pesan</p>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap min-h-[60px]">
                {selectedLog.messageContent || <span className="italic text-slate-400">Tidak ada konten</span>}
              </div>
            </div>

            {selectedLog.errorReason && (
              <div>
                <p className="text-xs font-semibold text-red-500 uppercase mb-1">⚠ Alasan Gagal</p>
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-700 dark:text-red-400">
                  {selectedLog.errorReason}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
