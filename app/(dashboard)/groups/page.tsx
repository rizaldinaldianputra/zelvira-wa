'use client';

import React, { useState } from 'react';
import { Table, Button, Input, Space, Card, Typography, message, Popconfirm, Upload, Dropdown, Switch } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  FilterOutlined,
  DownloadOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/axios';
import { useUpdateGroup } from '@/hooks/useGroups';

const { Title, Text } = Typography;

// Mock interfaces
interface Group {
  id: string;
  name: string;
  description: string;
  contactCount: number;
  isActive: boolean;
}

const fetchGroups = async (): Promise<Group[]> => {
  const response = await apiClient.get('/v1/contactgroups');
  return response.data;
};

export default function GroupsPage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const queryClient = useQueryClient();
  const updateGroup = useUpdateGroup();

  const { data: groups, isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/v1/contactgroups/${id}`);
      message.success('Group deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    } catch {
      message.error('Failed to delete group');
    }
  };

  const handleToggleActive = async (checked: boolean, record: Group) => {
    try {
      await updateGroup.mutateAsync({ ...record, isActive: checked });
      message.success(`Group ${checked ? 'activated' : 'deactivated'} successfully`);
    } catch {
      message.error('Failed to update group status');
    }
  };

  const columns = [
    {
      title: 'Group Name',
      dataIndex: 'name',
      key: 'name',
      filteredValue: [searchText],
      onFilter: (value: any, record: Group) =>
        record.name.toLowerCase().includes(String(value).toLowerCase()),
      className: 'font-semibold text-indigo-700',
      render: (text: string) => (
        <span className="flex items-center gap-2">
          <TeamOutlined className="text-lg" /> {text}
        </span>
      )
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      className: 'text-gray-500',
    },
    {
      title: 'Members',
      dataIndex: 'contactCount',
      key: 'contactCount',
      render: (count: number) => (
        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
          {count || 0} Contacts
        </span>
      )
    },
    {
      title: 'Active',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean, record: Group) => (
        <Switch
          checked={isActive !== false}
          onChange={(checked) => handleToggleActive(checked, record)}
          className={isActive !== false ? 'bg-indigo-600' : 'bg-gray-300'}
        />
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Group) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EditOutlined className="text-blue-500 text-lg" />}
            onClick={() => router.push(`/groups/edit?id=${record.id}`)}
            title="Edit Group"
          />
          <Popconfirm
            title="Delete Group"
            description="Are you sure you want to delete this group? All contacts inside will be unassigned."
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined className="text-lg" />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title level={2} className="!mb-0 !text-2xl sm:!text-3xl font-extrabold text-gray-800 dark:text-white tracking-tight">Contact Groups</Title>
          <Text className="text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">Organize your audience for targeted campaigns</Text>
        </div>
        <Space wrap className="w-full sm:w-auto">
          <Dropdown menu={{
            items: [
              { key: 'all', label: 'All Groups' },
              { key: 'active', label: 'Active Groups' },
              { key: 'archived', label: 'Archived Groups' }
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
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/groups/create')}
            size="large"
            className="btn-primary-gradient !h-10 !rounded-xl font-bold shadow-md hover:shadow-lg"
          >
            Create Group
          </Button>
        </Space>
      </div>

      <Card className="shadow-sm rounded-2xl border-gray-100 overflow-hidden" styles={{ body: { padding: '16px' } }}>
        <div className="mb-4">
          <Input
            placeholder="Search groups..."
            prefix={<SearchOutlined className="text-gray-400 mr-2" />}
            onChange={e => setSearchText(e.target.value)}
            className="max-w-md rounded-xl py-2"
          />
        </div>

        <Table
          columns={columns}
          dataSource={groups}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 10, className: 'mt-4' }}
          scroll={{ x: 650 }}
          className="border-none"
        />
      </Card>
    </div>
  );
}
