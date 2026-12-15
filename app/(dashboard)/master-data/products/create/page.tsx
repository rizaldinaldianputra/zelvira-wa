'use client';

import React from 'react';
import { Form, Input, InputNumber, Select, Button, Card, Typography, message, Space } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';

const { Title } = Typography;
const { Option } = Select;

export default function CreateProductPage() {
  const router = useRouter();
  const [form] = Form.useForm();

  const queryClient = useQueryClient();

  const onFinish = async (values: any) => {
    try {
      await apiClient.post('/v1/products', values);
      message.success('Product created successfully!');
      queryClient.invalidateQueries({ queryKey: ['products'] });
      router.push('/master-data/products');
    } catch {
      message.error('Failed to create product.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push('/master-data/products')}
          className="text-gray-500 hover:bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center"
        />
        <div>
          <Title level={2} className="!mb-0 !text-2xl font-bold text-gray-800 tracking-tight">Create Baru Product</Title>
          <div className="text-gray-500 font-medium text-sm mt-1">Add a new product to master data</div>
        </div>
      </div>

      <Card className="rounded-xl shadow-sm border-gray-100 max-w-3xl" styles={{ body: { padding: '32px' } }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          size="large"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Form.Item
              name="sku"
              label={<span className="font-semibold text-gray-700">SKU (Stock Keeping Unit)</span>}
              rules={[{ required: true, message: 'Please input the SKU!' }]}
            >
              <Input placeholder="e.g. PRD-001" className="rounded-lg" />
            </Form.Item>

            <Form.Item
              name="name"
              label={<span className="font-semibold text-gray-700">Product Name</span>}
              rules={[{ required: true, message: 'Please input the product name!' }]}
            >
              <Input placeholder="e.g. Industrial Widget A" className="rounded-lg" />
            </Form.Item>

            <Form.Item
              name="category"
              label={<span className="font-semibold text-gray-700">Category</span>}
              rules={[{ required: true, message: 'Please select a category!' }]}
            >
              <Select placeholder="Select a category" className="rounded-lg">
                <Option value="Hardware">Hardware</Option>
                <Option value="Consumable">Consumable</Option>
                <Option value="PPE">PPE</Option>
                <Option value="Machinery">Machinery</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="price"
              label={<span className="font-semibold text-gray-700">Price (Rp)</span>}
              rules={[{ required: true, message: 'Please input the price!' }]}
            >
              <InputNumber 
                className="w-full rounded-lg" 
                formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => (value ? Number(value.replace(/Rp\s?|(,*)/g, '')) : 0) as any}
                placeholder="0"
              />
            </Form.Item>

            <Form.Item
              name="status"
              label={<span className="font-semibold text-gray-700">Status</span>}
              rules={[{ required: true, message: 'Please select status!' }]}
              initialValue="Active"
            >
              <Select className="rounded-lg">
                <Option value="Active">Active</Option>
                <Option value="Out of Stock">Out of Stock</Option>
                <Option value="Discontinued">Discontinued</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            name="description"
            label={<span className="font-semibold text-gray-700">Description</span>}
          >
            <Input.TextArea rows={4} placeholder="Product description..." className="rounded-lg" />
          </Form.Item>

          <Form.Item className="mb-0 mt-8">
            <Space className="w-full justify-end">
              <Button onClick={() => router.push('/master-data/products')} className="px-6 h-11 rounded-lg font-medium">
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                icon={<SaveOutlined />} 
                className="bg-indigo-600 hover:bg-indigo-700 h-11 px-8 rounded-lg font-semibold shadow-md shadow-indigo-500/20 border-none"
              >
                Simpan Data
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
