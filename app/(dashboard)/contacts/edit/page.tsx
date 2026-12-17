'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Form, Input, Button, Card, Typography, Spin, message, Select, Space } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams } from 'next/navigation';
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

function EditContactForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [initialData, setInitialData] = useState<any>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const { data: groups, isLoading: loadingGroups } = useGroups();

  useEffect(() => {
    const loadContact = async () => {
      try {
        const response = await apiClient.get(`/v1/contacts/${id}`);
        const data = response.data;
        let prefix = '62';
        let phoneNum = String(data.phone || '').replace(/\D/g, '');
        if (phoneNum.startsWith('0')) {
          phoneNum = phoneNum.substring(1);
        } else {
          const commonPrefixes = ['62', '60', '65', '1'];
          for (const p of commonPrefixes) {
            if (phoneNum.startsWith(p)) {
              prefix = p;
              phoneNum = phoneNum.substring(p.length);
              break;
            }
          }
        }
        
        const formattedData = {
           ...data,
           prefix: prefix,
           phone: phoneNum
        };
        setInitialData(formattedData);
        form.setFieldsValue(formattedData);
      } catch {
        message.error('Failed to load contact data.');
      } finally {
        setFetching(false);
      }
    };

    if (id) {
      loadContact();
    }
  }, [id, form]);

  const onFinish = async (values: any) => {
    if (!id) {
      message.error('ID kontak tidak ditemukan.');
      return;
    }
    setLoading(true);
    try {
      const cleanNumber = String(values.phone || '').replace(/\D/g, '').replace(/^0+/, '');
      const payload = {
        name: values.name,
        phone: `${values.prefix || '62'}${cleanNumber}`,
        group: values.group ?? null,
      };
      await apiClient.put(`/v1/contacts/${id}`, payload);
      message.success('Contact updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      router.push('/contacts');
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update contact.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spin size="large" description="Loading contact data..." />
      </div>
    );
  }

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
          <Title level={2} className="!mb-0 !text-3xl font-extrabold text-gray-800 tracking-tight">Edit Contact</Title>
          <Text className="text-gray-500 font-medium uppercase tracking-wider text-xs">Update your audience entry details</Text>
        </div>
      </div>

      <Card className="shadow-lg rounded-2xl border-gray-100 p-4 md:p-6 bg-white">
        <Form
          form={form}
          layout="vertical"
          initialValues={initialData}
          onFinish={onFinish}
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
            label={<span className="font-semibold text-gray-700">Phone Number</span>}
          >
            <Space.Compact style={{ width: '100%' }}>
              <Form.Item name="prefix" noStyle>
                <Select 
                  showSearch
                  style={{ width: 100 }} 
                  className="h-full rounded-l-xl [&_.ant-select-selector]:rounded-r-none"
                  options={countryOptions}
                  filterOption={(input, option) =>
                    ((option?.label as string) ?? '').toLowerCase().includes(input.toLowerCase()) ||
                    ((option?.name as string) ?? '').toLowerCase().includes(input.toLowerCase()) ||
                    ((option?.value as string) ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                />
              </Form.Item>
              <Form.Item 
                name="phone" 
                noStyle 
                rules={[
                  { required: true, message: 'Please enter phone number' },
                  { pattern: /^[1-9]\d{1,14}$/, message: 'Please enter a valid phone number (e.g. 812345678)' }
                ]}
              >
                <Input 
                  placeholder="e.g. 81234567890" 
                  className="rounded-r-xl !h-11 rounded-l-none border-l-0" 
                />
              </Form.Item>
            </Space.Compact>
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
              Save Changes
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}

export default function EditContactPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-24">
        <Spin size="large" description="Loading..." />
      </div>
    }>
      <EditContactForm />
    </Suspense>
  );
}
