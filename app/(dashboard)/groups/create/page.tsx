'use client';

import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

const { Title, Text } = Typography;

export default function CreateGroupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await apiClient.post('/v1/contactgroups', values);
      messageApi.success('Group created successfully!');
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      router.push('/groups');
    } catch {
      messageApi.error('Failed to create group.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {contextHolder}
      <div className="flex items-center gap-4">
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push('/groups')}
          className="text-lg w-10 h-10 hover:bg-gray-100 flex items-center justify-center rounded-xl"
        />
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 tracking-tight">Create New Group</Title>
          <Text className="text-gray-500 font-medium uppercase tracking-wider text-xs">Define a new segment for campaigns</Text>
        </div>
      </div>

      <Card className="shadow-lg rounded-2xl border-gray-100 p-4 md:p-6 bg-white">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          size="large"
          className="space-y-4"
        >
          <Form.Item
            name="name"
            label={<span className="font-semibold text-gray-700">Group Name</span>}
            rules={[{ required: true, message: 'Please enter group name' }]}
          >
            <Input placeholder="e.g. VIP Customers" className="rounded-xl !h-11" />
          </Form.Item>

          <Form.Item
            name="description"
            label={<span className="font-semibold text-gray-700">Description</span>}
          >
            <Input.TextArea 
              placeholder="Describe this group's purpose..." 
              className="rounded-xl py-3" 
              rows={4} 
            />
          </Form.Item>

          <div className="pt-4 flex justify-end gap-3">
            <Button 
              size="large" 
              onClick={() => router.push('/groups')}
              className="rounded-xl font-semibold border-gray-200"
            >
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              icon={<SaveOutlined />}
              className="btn-primary-gradient !h-11 !rounded-xl font-bold shadow-md hover:shadow-lg flex items-center"
            >
              Save Group
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
