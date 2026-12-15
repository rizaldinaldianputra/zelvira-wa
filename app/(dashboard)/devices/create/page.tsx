"use client";

import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Switch, Typography, Space, Spin, App } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { apiClient as axiosInstance } from '@/lib/axios';
import { QRCodeSVG } from 'qrcode.react';

const { Title, Paragraph } = Typography;

export default function CreateDevicePage() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const router = useRouter();
  const [isInitializing, setIsInitializing] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [pollingId, setPollingId] = useState<number | null>(null);
  const [formValues, setFormValues] = useState<any>(null);

  useEffect(() => {
    return () => {
      if (pollingId) clearInterval(pollingId);
    };
  }, [pollingId]);

  const handleStartConnection = async (values: any) => {
    try {
      setIsInitializing(true);
      setFormValues(values);
      // Don't save to DB yet, just initialize the session
      const res = await axiosInstance.post('/v1/devices/init-session');
      setCurrentSessionId(res.data.sessionId);
      message.info('Generating QR code...');
      startQrPolling(res.data.sessionId, values);
    } catch (err) {
      message.error('Failed to initialize session');
      setIsInitializing(false);
    }
  };

  const startQrPolling = (sessionId: string, formData: any) => {
    const pollInterval = setInterval(async () => {
      try {
        const res = await axiosInstance.get(`/v1/devices/session-status/${sessionId}`);
        if (res.data.qr) {
          setQrCode(res.data.qr);
        }
        if (res.data.sessionStatus === 'ERROR') {
          clearInterval(pollInterval as unknown as number);
          setPollingId(null);
          setIsInitializing(false);
          message.error('Gagal membuat QR Code dari WhatsApp Engine. Silakan coba lagi.');
          return;
        }
        if (res.data.sessionStatus === 'READY') {
          clearInterval(pollInterval as unknown as number);
          setPollingId(null);

          try {
            // Now save the device to the database!
            await axiosInstance.post('/v1/devices', {
              ...formData,
              sessionId: sessionId,
              phoneNumber: res.data.phone || null,
              status: 'READY',
              isDefault: formData?.isDefault ?? false,
              isOtpSender: false,
              isResender: false
            });

            message.success('WhatsApp connected and device saved successfully!');
            router.push('/devices');
          } catch (saveErr: any) {
            console.error('Failed to save device record:', saveErr);
            message.error(saveErr.response?.data?.message || 'Device connected, but failed to save record.');
            // Still redirect to devices since auto-sync will register it
            router.push('/devices');
          }
        }
      } catch (err) {
        // ignore polling errors
      }
    }, 1500) as unknown as number;

    setPollingId(pollInterval);
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-4">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => router.push('/devices')}
        />
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Add New Device</h1>
          <p className="text-gray-500">Connect a new WhatsApp session</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm rounded-xl border-gray-100">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleStartConnection}
            disabled={isInitializing}
          >
            <Form.Item
              name="name"
              label="Device Name"
              rules={[{ required: true, message: 'Please input a device name!' }]}
            >
              <Input placeholder="e.g. Support Phone 1" size="large" />
            </Form.Item>

            <Form.Item
              name="isDefault"
              valuePropName="checked"
              initialValue={false}
              label="Set as Default Sender"
              tooltip="If enabled, this device will be used automatically when sending messages without specifying a device."
            >
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>

            <Form.Item className="mt-8 mb-0">
              <Space>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={isInitializing && !qrCode}
                >
                  Connect Device
                </Button>
                <Button size="large" onClick={() => router.push('/devices')}>
                  Cancel
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>

        {isInitializing && (
          <Card className="shadow-sm rounded-xl border-gray-100 flex items-center justify-center min-h-[300px]">
            <div className="flex flex-col items-center justify-center text-center p-4">
              {!qrCode ? (
                <>
                  <Spin size="large" className="mb-4" />
                  <Paragraph className="text-gray-500">Initializing session and generating QR Code...</Paragraph>
                </>
              ) : (
                <>
                  <div className="mb-4 bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100 max-w-full overflow-hidden flex justify-center">
                    <QRCodeSVG value={qrCode} size={220} includeMargin={true} bgColor="#ffffff" fgColor="#000000" />
                  </div>
                  <Title level={4}>Scan to Connect</Title>
                  <Paragraph className="text-gray-500 max-w-sm">
                    Open WhatsApp on your phone, tap Settings &gt; Linked Devices, and point your camera at this screen.
                  </Paragraph>
                </>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
