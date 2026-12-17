'use client';

import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Space, message, Select } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { useGroups } from '@/hooks/useGroups';
import { customList } from 'country-codes-list';

const { Title, Text } = Typography;

const rawCountryCodes = customList('countryCode', '{countryCallingCode}|{flag}|{countryNameEn}');
const countryOptions = Object.entries(rawCountryCodes)
  .map(([code, val]) => {
    const [callingCode, flag, name] = (val as string).split('|');
    return {
      label: `${flag} +${callingCode}`,
      value: callingCode,
      name: name,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export default function CreateContactPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const { data: groups, isLoading: loadingGroups } = useGroups();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const payload = { ...values, phone: `${values.prefix}${values.phone}` };
      await apiClient.post('/v1/contacts', payload);
      message.success('Contact created successfully!');
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      router.push('/contacts');
    } catch (err: any) {
      message.error(
        err?.response?.data?.message || 'Gagal membuat kontak. Cek batas kuota tier Anda.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push('/contacts')}
          className="text-lg w-10 h-10 hover:bg-gray-100 flex items-center justify-center rounded-xl"
        />
        <div>
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 tracking-tight">Add New Contact</Title>
          <Text className="text-gray-500 font-medium uppercase tracking-wider text-xs">Create a new audience entry</Text>
        </div>
      </div>

      <Card className="shadow-lg rounded-2xl border-gray-100 p-4 md:p-6 bg-white">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ prefix: '62' }}
          requiredMark={false}
          size="large"
          className="space-y-4"
        >
          <Form.Item
            name="name"
            label={<span className="font-semibold text-gray-700">Full Name</span>}
            rules={[{ required: true, message: 'Please enter contact name' }]}
          >
            <Input placeholder="e.g. John Doe" className="rounded-xl !h-11" />
          </Form.Item>

          <Form.Item
            name="phone"
            label={<span className="font-semibold text-gray-700">Phone Number</span>}
            rules={[
              { required: true, message: 'Please enter phone number' },
              { pattern: /^[1-9]\d{1,14}$/, message: 'Please enter a valid phone number (e.g. 812345678)' }
            ]}
          >
            <Input 
              addonBefore={
                <Form.Item name="prefix" noStyle>
                  <Select 
                    showSearch
                    style={{ width: 100 }} 
                    className="h-full"
                    options={countryOptions}
                    filterOption={(input, option) =>
                      ((option?.label as string) ?? '').toLowerCase().includes(input.toLowerCase()) ||
                      ((option?.name as string) ?? '').toLowerCase().includes(input.toLowerCase()) ||
                      ((option?.value as string) ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                  />
                </Form.Item>
              }
              placeholder="e.g. 81234567890" 
              className="rounded-xl !h-11" 
            />
          </Form.Item>

          <Form.Item
            name="group"
            label={<span className="font-semibold text-gray-700">Select Group (Optional)</span>}
          >
            <Select 
              placeholder="Assign to group" 
              className="rounded-xl !h-11"
              loading={loadingGroups}
              options={groups?.map(g => ({ label: g.name, value: g.name })) || []}
            />
          </Form.Item>

          <div className="pt-4 flex justify-end gap-3">
            <Button 
              size="large" 
              onClick={() => router.push('/contacts')}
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
              Save Contact
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
