'use client';

import React from 'react';
import { Form, Input, Select, DatePicker, Button, Radio, Space, Typography, Alert } from 'antd';
import { useCampaignStore } from '../../store/campaign.store';
import { useGroups } from '../../hooks/useGroups';

const { TextArea } = Input;
const { Text } = Typography;

interface CampaignFormProps {
  onSubmit: (values: any) => void;
  loading: boolean;
}

export function CampaignForm({ onSubmit, loading }: CampaignFormProps) {
  const [form] = Form.useForm();
  const selectedContacts = useCampaignStore((state) => state.selectedContacts);
  const { data: groups, isLoading: loadingGroups } = useGroups();
  
  const targetType = Form.useWatch('targetType', form);
  const isScheduled = Form.useWatch('isScheduled', form);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onSubmit}
      initialValues={{ targetType: 'ALL', isScheduled: false }}
      className="max-w-2xl bg-white p-6 rounded-lg shadow-sm"
    >
      <h2 className="text-xl font-semibold mb-4">Create Broadcast Campaign</h2>

      <Form.Item name="name" label="Campaign Name" rules={[{ required: true }]}>
        <Input placeholder="e.g. Promo Merdeka" />
      </Form.Item>

      <Form.Item name="targetType" label="Target Audience" rules={[{ required: true }]}>
        <Radio.Group>
          <Space direction="vertical">
            <Radio value="ALL">All Contacts</Radio>
            <Radio value="GROUP">Contact Group</Radio>
            <Radio value="SELECTED">
              Selected Contacts 
              {selectedContacts.length > 0 && <Text type="secondary" className="ml-2">({selectedContacts.length} selected)</Text>}
            </Radio>
          </Space>
        </Radio.Group>
      </Form.Item>

      {targetType === 'GROUP' && (
        <Form.Item name="targetGroupId" label="Select Group" rules={[{ required: true }]}>
          <Select loading={loadingGroups} placeholder="Choose a group">
            {groups?.map(g => (
              <Select.Option key={g.id} value={g.id}>{g.name} ({g.contactCount} contacts)</Select.Option>
            ))}
          </Select>
        </Form.Item>
      )}

      {targetType === 'SELECTED' && selectedContacts.length === 0 && (
        <Alert message="Please select contacts from the Contacts page first." type="warning" showIcon className="mb-4" />
      )}

      <Form.Item name="messageTemplate" label="Message Template" rules={[{ required: true }]}>
        <TextArea rows={6} placeholder="Hello {{name}}, we have a special offer for you!" />
      </Form.Item>
      <Text type="secondary" className="block -mt-4 mb-4">Use {'{{name}}'} to insert the contact's name.</Text>

      <Form.Item name="isScheduled" label="Send Option">
        <Radio.Group>
          <Radio value={false}>Send Now</Radio>
          <Radio value={true}>Schedule for Later</Radio>
        </Radio.Group>
      </Form.Item>

      {isScheduled && (
        <Form.Item name="scheduledAt" label="Schedule Time" rules={[{ required: true }]}>
          <DatePicker showTime className="w-full" />
        </Form.Item>
      )}

      <Form.Item className="mt-8">
        <Button type="primary" htmlType="submit" size="large" loading={loading} className="w-full">
          {isScheduled ? 'Schedule Campaign' : 'Send Broadcast Now'}
        </Button>
      </Form.Item>
    </Form>
  );
}
