"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  Typography,
  Button,
  Tag,
  Space,
  List,
  Popconfirm,
  message,
} from "antd";
import {
  WhatsAppOutlined,
  DisconnectOutlined,
  CheckCircleFilled,
  MobileOutlined,
} from "@ant-design/icons";
import { apiClient as axiosInstance } from "@/lib/axios";

const { Title, Text } = Typography;

interface Device {
  id: number;
  name: string;
  sessionId: string;
  phoneNumber: string | null;
  status: string;
  isDefault: boolean;
  createdAt: string;
}

export default function SettingsPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  useEffect(() => {
    fetchActiveDevices();
  }, []);

  const fetchActiveDevices = async () => {
    try {
      setLoadingInitial(true);
      const res = await axiosInstance.get("/v1/devices");
      // Only show devices that are READY or in use
      const activeDevices = res.data.filter(
        (d: Device) => d.status === "READY",
      );
      setDevices(activeDevices);
    } catch (error) {
      console.error("Failed to fetch devices", error);
      message.error("Failed to load active devices");
    } finally {
      setLoadingInitial(false);
    }
  };

  const handleDisconnect = async (id: number) => {
    try {
      await axiosInstance.delete(`/v1/devices/${id}`);
      message.success("Device disconnected and removed.");
      fetchActiveDevices();
    } catch (error) {
      message.error("Network error when disconnecting.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <Title
          level={2}
          className="!mb-0 !text-3xl font-bold text-gray-800 dark:text-white tracking-tight"
        >
          Settings & Connection
        </Title>
        <Text className="text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">
          Manage your active WhatsApp devices
        </Text>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Devices Card */}
        <Card
          className="shadow-sm rounded-xl border-gray-100"
          styles={{ body: { padding: "20px" } }}
        >
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center text-2xl">
                <WhatsAppOutlined />
              </div>
              <Title level={4} className="!mb-0">
                Active Connected Devices
              </Title>
            </div>
          </div>

          {!loadingInitial ? (
            devices.length > 0 ? (
              <div className="space-y-4">
                {devices.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl p-4 border border-gray-100 dark:border-slate-700"
                  >
                    <div className="flex gap-4">
                      <MobileOutlined className="text-3xl text-gray-400 mt-2" />
                      <div>
                        <div className="font-semibold text-gray-800 dark:text-gray-200">
                          {item.name}{" "}
                          {item.isDefault && (
                            <Tag color="blue" className="ml-2">
                              Default
                            </Tag>
                          )}
                        </div>
                        <div className="flex flex-col gap-1 mt-1">
                          <Text className="text-gray-500 font-mono text-xs">
                            {item.phoneNumber || "N/A"}
                          </Text>
                          <Space size="small">
                            <Tag color="success" icon={<CheckCircleFilled />}>
                              Connected
                            </Tag>
                          </Space>
                        </div>
                      </div>
                    </div>
                    <Popconfirm
                      title="Disconnect Device"
                      description="Are you sure you want to disconnect this device?"
                      onConfirm={() => handleDisconnect(item.id)}
                      okText="Yes"
                      cancelText="No"
                      okButtonProps={{ danger: true }}
                    >
                      <Button
                        type="text"
                        danger
                        icon={<DisconnectOutlined />}
                      />
                    </Popconfirm>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-gray-200 dark:border-slate-700">
                <WhatsAppOutlined className="text-5xl text-gray-300 mb-4" />
                <Text className="text-gray-500 max-w-xs mx-auto font-medium">
                  No active devices connected. Go to the Devices page to add
                  one.
                </Text>
              </div>
            )
          ) : (
            <div className="py-12 flex justify-center">
              <span className="text-gray-500">Loading devices...</span>
            </div>
          )}
        </Card>

        {/* Account Info Card */}
        <Card
          className="shadow-sm rounded-xl border-gray-100"
          styles={{ body: { padding: "20px" } }}
        >
          <Title level={4} className="!mb-6">
            Account Information
          </Title>

          <div className="space-y-6">
            <div>
              <Text className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1 block">
                Plan & Usage
              </Text>
              <div className="flex justify-between items-end border-b border-gray-100 dark:border-slate-700 pb-3">
                <span className="font-medium text-lg text-gray-800 dark:text-gray-200">
                  Professional Plan
                </span>
                <Tag color="purple">Active</Tag>
              </div>
            </div>

            <div>
              <Text className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1 block">
                Message Quota
              </Text>
              <div className="flex justify-between items-end border-b border-gray-100 dark:border-slate-700 pb-3">
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  8,500 / 10,000{" "}
                  <span className="text-sm font-normal text-gray-400">
                    messages
                  </span>
                </span>
                <span className="text-blue-500 text-sm font-medium cursor-pointer">
                  Upgrade
                </span>
              </div>
            </div>

            <div>
              <Text className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1 block">
                API Webhook
              </Text>
              <div className="bg-gray-50 dark:bg-slate-800 p-3 rounded-lg border border-gray-200 dark:border-slate-700 flex justify-between items-center mt-2">
                <code className="text-xs text-gray-600 dark:text-slate-400 font-mono truncate">
                  https://api.zelvira.com/wa/webhook
                </code>
                <Button size="small" type="link">
                  Copy
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
