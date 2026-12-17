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
  Modal,
  Input,
  Alert,
  Form,
} from "antd";
import {
  WhatsAppOutlined,
  DisconnectOutlined,
  CheckCircleFilled,
  MobileOutlined,
  SendOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
  LockOutlined,
  CopyOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { apiClient as axiosInstance, getApiUrl } from "@/lib/axios";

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
  const router = useRouter();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [accountInfo, setAccountInfo] = useState<any>(null);
  const [quotaInfo, setQuotaInfo] = useState<any>(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordForm] = Form.useForm();
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testingDevice, setTestingDevice] = useState<Device | null>(null);
  const [testTargetNumber, setTestTargetNumber] = useState("");
  const [testMessage, setTestMessage] = useState("");
  const [testingLoading, setTestingLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchActiveDevices();
    fetchAccountData();
  }, []);

  const fetchAccountData = async () => {
    try {
      const [meRes, statsRes] = await Promise.all([
        axiosInstance.get("/auth/me"),
        axiosInstance.get("/v1/dashboard/stats").catch(() => ({ data: null })),
      ]);
      setAccountInfo(meRes.data || null);
      setQuotaInfo(statsRes?.data?.tierQuota || null);
    } catch (error) {
      console.error("Failed to fetch account info", error);
    }
  };

  const handleChangePassword = async (values: any) => {
    setChangingPassword(true);
    try {
      const res = await axiosInstance.post("/auth/change-password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success(res.data?.message || "Password berhasil diperbarui!");
      passwordForm.resetFields();
    } catch (err: any) {
      message.error(err?.response?.data?.message || "Gagal mengubah password.");
    } finally {
      setChangingPassword(false);
    }
  };

  const fetchActiveDevices = async () => {
    try {
      setLoadingInitial(true);
      const res = await axiosInstance.get("/v1/devices");
      const activeDevices = (res.data || []).filter((d: Device) =>
        ["READY", "CONNECTED"].includes((d.status || "").toUpperCase()),
      );
      setDevices(activeDevices);
    } catch (error) {
      console.error("Failed to fetch devices", error);
      message.error("Failed to load active devices");
    } finally {
      setLoadingInitial(false);
    }
  };

  const handleOpenTestModal = (device: Device) => {
    setTestingDevice(device);
    setTestTargetNumber(device.phoneNumber || "");
    setTestMessage(
      `✅ Test Koneksi Zelvira WA Gateway berhasil! Perangkat "${device.name}" aktif dan berfungsi.`,
    );
    setTestResult(null);
    setTestModalOpen(true);
  };

  const handleRunTest = async () => {
    if (!testingDevice) return;
    if (!testTargetNumber.trim()) {
      message.warning("Masukkan nomor WhatsApp tujuan untuk test kirim.");
      return;
    }
    setTestingLoading(true);
    setTestResult(null);
    try {
      const res = await axiosInstance.post(`/v1/devices/${testingDevice.id}/test`, {
        targetNumber: testTargetNumber.trim(),
        message: testMessage.trim(),
      });
      const msg = res.data?.message || "WA Gateway terhubung dan pesan test berhasil dikirim!";
      setTestResult({ type: "success", text: msg });
      message.success("Test WA Gateway berhasil!");
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.message ||
        "Gagal menghubungi WA Gateway. Pastikan sesi WhatsApp sudah READY.";
      setTestResult({ type: "error", text: errMsg });
      message.error(errMsg);
    } finally {
      setTestingLoading(false);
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
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center text-2xl">
                <WhatsAppOutlined />
              </div>
              <Title level={4} className="!mb-0">
                Active Connected Devices
              </Title>
            </div>
            <Button
              icon={<ReloadOutlined spin={loadingInitial} />}
              onClick={fetchActiveDevices}
              className="rounded-lg"
            >
              Refresh
            </Button>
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
                    <Space size="small" className="self-end sm:self-center">
                      <Button
                        type="primary"
                        size="small"
                        icon={<ThunderboltOutlined />}
                        onClick={() => handleOpenTestModal(item)}
                        className="bg-emerald-600 hover:!bg-emerald-700 !rounded-lg font-medium"
                      >
                        Test Koneksi
                      </Button>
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
                          title="Disconnect Device"
                        />
                      </Popconfirm>
                    </Space>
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
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center text-lg">
              <UserOutlined />
            </div>
            <Title level={4} className="!mb-0">
              Account Information
            </Title>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-gray-100 dark:border-slate-700 pb-4">
              <div>
                <Text className="text-gray-400 text-xs uppercase font-bold tracking-wider block">
                  Username
                </Text>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {accountInfo?.username || "-"}
                </span>
              </div>
              <div>
                <Text className="text-gray-400 text-xs uppercase font-bold tracking-wider block">
                  Email
                </Text>
                <span className="font-semibold text-gray-800 dark:text-gray-200 break-all">
                  {accountInfo?.email || "-"}
                </span>
              </div>
              <div>
                <Text className="text-gray-400 text-xs uppercase font-bold tracking-wider block">
                  No. WhatsApp / HP
                </Text>
                <span className="font-mono text-sm text-gray-800 dark:text-gray-200">
                  {accountInfo?.phoneNumber || "-"}
                </span>
              </div>
              <div>
                <Text className="text-gray-400 text-xs uppercase font-bold tracking-wider block">
                  Organisasi / Bisnis
                </Text>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {accountInfo?.organizationName || "-"}
                </span>
              </div>
              <div>
                <Text className="text-gray-400 text-xs uppercase font-bold tracking-wider block">
                  Role &amp; Verifikasi
                </Text>
                <Space size={4} className="mt-0.5">
                  <Tag color="blue">{accountInfo?.role || "ROLE_USER"}</Tag>
                  <Tag color={accountInfo?.isEmailVerified ? "success" : "warning"}>
                    {accountInfo?.isEmailVerified ? "Verified" : "Unverified"}
                  </Tag>
                </Space>
              </div>
              <div>
                <Text className="text-gray-400 text-xs uppercase font-bold tracking-wider block">
                  Paket Aktif
                </Text>
                <div className="flex items-center gap-2 mt-0.5">
                  <Tag color="green" className="font-bold">
                    {quotaInfo?.tierName || accountInfo?.tierName || "Free"}
                  </Tag>
                </div>
              </div>
            </div>

            <div>
              <Text className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1 block">
                Kuota Pesan Bulan Ini
              </Text>
              <div className="flex flex-wrap justify-between items-end gap-2 border-b border-gray-100 dark:border-slate-700 pb-3">
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {quotaInfo?.usedMessagesThisMonth ?? 0} /{" "}
                  {quotaInfo?.unlimited || quotaInfo?.maxMessagesPerMonth == null || quotaInfo?.maxMessagesPerMonth < 0
                    ? "Unlimited"
                    : quotaInfo.maxMessagesPerMonth}{" "}
                  <span className="text-sm font-normal text-gray-400">messages</span>
                </span>
                <Button
                  type="link"
                  size="small"
                  onClick={() => router.push("/upgrade")}
                  className="!p-0 text-emerald-600 font-semibold"
                >
                  Upgrade Paket
                </Button>
              </div>
            </div>

            <div>
              <Text className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1 block">
                API Webhook
              </Text>
              <div className="bg-gray-50 dark:bg-slate-800 p-3 rounded-lg border border-gray-200 dark:border-slate-700 flex justify-between items-center gap-2 mt-2">
                <code className="text-xs text-gray-600 dark:text-slate-400 font-mono truncate">
                  {`${getApiUrl()}/v1/webhook/wa-log`}
                </code>
                <Button
                  size="small"
                  type="link"
                  icon={<CopyOutlined />}
                  onClick={() => {
                    navigator.clipboard.writeText(`${getApiUrl()}/v1/webhook/wa-log`);
                    message.success("Webhook URL disalin!");
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Change Password Card */}
      <Card
        className="shadow-sm rounded-xl border-gray-100 max-w-2xl"
        styles={{ body: { padding: "20px" } }}
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center text-lg">
            <LockOutlined />
          </div>
          <div>
            <Title level={4} className="!mb-0">
              Ganti Password
            </Title>
            <Text className="text-xs text-gray-400">
              Perbarui password akun Anda secara berkala untuk keamanan
            </Text>
          </div>
        </div>

        <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Form.Item
              name="currentPassword"
              label="Password Lama"
              rules={[{ required: true, message: "Masukkan password lama" }]}
            >
              <Input.Password placeholder="Password lama" />
            </Form.Item>
            <Form.Item
              name="newPassword"
              label="Password Baru"
              rules={[
                { required: true, message: "Masukkan password baru" },
                { min: 6, message: "Minimal 6 karakter" },
              ]}
            >
              <Input.Password placeholder="Minimal 6 karakter" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="Konfirmasi Password"
              dependencies={["newPassword"]}
              rules={[
                { required: true, message: "Ulangi password baru" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("newPassword") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Konfirmasi password tidak cocok!"));
                  },
                }),
              ]}
            >
              <Input.Password placeholder="Ulangi password baru" />
            </Form.Item>
          </div>
          <Button
            type="primary"
            htmlType="submit"
            loading={changingPassword}
            className="bg-emerald-600 hover:!bg-emerald-700 rounded-lg font-semibold"
          >
            Simpan Password Baru
          </Button>
        </Form>
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2 font-bold">
            <WhatsAppOutlined className="text-emerald-600 text-lg" />
            <span>Test Koneksi WA Gateway: {testingDevice?.name}</span>
          </div>
        }
        open={testModalOpen}
        onCancel={() => setTestModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setTestModalOpen(false)}>
            Tutup
          </Button>,
          <Button
            key="send"
            type="primary"
            icon={<SendOutlined />}
            loading={testingLoading}
            onClick={handleRunTest}
            className="bg-emerald-600 hover:!bg-emerald-700"
          >
            Kirim Pesan Test
          </Button>,
        ]}
      >
        <div className="space-y-4 pt-2">
          <div className="text-xs text-gray-500">
            Session ID: <code className="font-mono bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{testingDevice?.sessionId}</code>
          </div>

          <div>
            <Text className="text-xs font-semibold block mb-1">Nomor WhatsApp Tujuan Test</Text>
            <Input
              placeholder="Contoh: 6281234567890"
              value={testTargetNumber}
              onChange={(e) => setTestTargetNumber(e.target.value)}
            />
            <Text className="text-[11px] text-gray-400">
              Default ke nomor WhatsApp perangkat Anda sendiri, atau ubah ke nomor lain.
            </Text>
          </div>

          <div>
            <Text className="text-xs font-semibold block mb-1">Pesan Test</Text>
            <Input.TextArea
              rows={3}
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
            />
          </div>

          {testResult && (
            <Alert
              type={testResult.type}
              showIcon
              message={testResult.type === "success" ? "Berhasil Terhubung & Terkirim" : "Koneksi / Pengiriman Gagal"}
              description={testResult.text}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
