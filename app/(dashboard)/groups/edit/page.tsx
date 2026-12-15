'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Form, Input, Button, Card, Typography, Spin, message } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

const { Title, Text } = Typography;

function EditGroupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadGroup = async () => {
      try {
        const response = await apiClient.get(`/v1/contactgroups/${id}`);
        form.setFieldsValue(response.data);
      } catch {
        message.error('Failed to load group details.');
      } finally {
        setFetching(false);
      }
    };

    if (id) {
      loadGroup();
    }
  }, [id, form]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await apiClient.put(`/v1/contactgroups/${id}`, values);
      message.success('Group updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      router.push('/groups');
    } catch {
      message.error('Failed to update group.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spin size="large" tip="Loading group details..." />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push('/groups')}
          className="text-lg w-10 h-10 hover:bg-gray-100 flex items-center justify-center rounded-xl"
        />
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 tracking-tight">Edit Group</Title>
          <Text className="text-gray-500 font-medium uppercase tracking-wider text-xs">Modify contact segment information</Text>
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
              Save Changes
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}

export default function EditGroupPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-24">
        <Spin size="large" tip="Loading..." />
      </div>
    }>
      <EditGroupForm />
    </Suspense>
  );
}
