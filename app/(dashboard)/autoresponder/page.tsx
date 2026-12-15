'use client';

import React, { useState } from 'react';
import { Table, Button, Space, Card, Typography, Tag, Switch, message } from 'antd';
import {
  PlusOutlined,
  MessageOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/axios';

const { Title, Text } = Typography;

interface AutoResponderRule {
  id: string;
  keyword: string;
  conditionType: 'exact' | 'contains';
  replyMessage: string;
  isActive: boolean;
}

const fetchRules = async (): Promise<AutoResponderRule[]> => {
  const response = await apiClient.get('/v1/auto-responder-rules');
  return response.data;
};

export default function AutoResponderPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleToggleActive = async (record: AutoResponderRule, checked: boolean) => {
    try {
      await apiClient.put(`/v1/auto-responder-rules/${record.id}`, {
        keyword: record.keyword,
        conditionType: record.conditionType,
        replyMessage: record.replyMessage,
        isActive: checked,
      });
      message.success(`Rule "${record.keyword}" ${checked ? 'diaktifkan' : 'dinonaktifkan'}.`);
      queryClient.invalidateQueries({ queryKey: ['autoresponder'] });
    } catch {
      message.error('Gagal mengubah status aturan.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/v1/auto-responder-rules/${id}`);
      queryClient.invalidateQueries({ queryKey: ['autoresponder'] });
    } catch {
      // ignore
    }
  };

  const { data: rules, isLoading } = useQuery({
    queryKey: ['autoresponder'],
    queryFn: fetchRules,
  });



  const columns = [
    {
      title: 'Keyword',
      dataIndex: 'keyword',
      key: 'keyword',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'Condition',
      dataIndex: 'conditionType',
      key: 'conditionType',
      render: (cond: string) => {
        const lower = (cond || '').toLowerCase();
        const label =
          lower === 'exact'
            ? 'Exact Match'
            : lower === 'starts_with'
              ? 'Starts With'
              : 'Contains';
        const color = lower === 'exact' ? 'green' : lower === 'starts_with' ? 'cyan' : 'purple';
        return <Tag color={color}>{label}</Tag>;
      },
    },
    {
      title: 'Reply Message',
      dataIndex: 'replyMessage',
      key: 'replyMessage',
      render: (text: string) => <div className="max-w-xs truncate" title={text}>{text}</div>,
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (active: boolean, record: AutoResponderRule) => (
        <Space>
          <Switch
            checked={Boolean(active)}
            onChange={(checked) => handleToggleActive(record, checked)}
            checkedChildren="Active"
            unCheckedChildren="Inactive"
          />
        </Space>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            className="text-emerald-600 hover:text-emerald-700" 
            onClick={() => router.push(`/autoresponder/edit?id=${record.id}`)}
            title="Edit Rule"
          />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} title="Delete Rule" />
        </Space>
      ),
    },
  ];



  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-1 !text-2xl font-bold">Auto-Responder</Title>
          <Text className="text-gray-500">Balas pesan masuk secara otomatis berdasarkan kata kunci.</Text>
        </div>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={() => router.push('/autoresponder/create')}
          className="btn-primary-gradient !h-10 !px-6 font-semibold shadow-md"
        >
          Buat Rule Baru
        </Button>
      </div>

      <Card className="shadow-sm rounded-2xl border-gray-100 overflow-hidden">
        <Table 
          columns={columns} 
          dataSource={rules} 
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 750 }}
          className="custom-table"
        />
      </Card>

    </div>
  );
}
