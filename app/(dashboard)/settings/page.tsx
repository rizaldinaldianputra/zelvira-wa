"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  Tag,
  Popconfirm,
  message,
  Modal,
  Input,
  Alert,
  Form,
  Progress,
  Skeleton,
  Empty,
  Tooltip,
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
  CrownOutlined,
  SettingOutlined,
  SafetyCertificateOutlined,
  ApiOutlined,
  ArrowRightOutlined,
  MailOutlined,
  BankOutlined,
} from "@ant-design/icons";

import { useRouter } from "next/navigation";
import { apiClient as axiosInstance, getApiUrl } from "@/lib/axios";

interface Device {
  id: number;
  name: string;
  sessionId: string;
  phoneNumber: string | null;
  status: string;
  isDefault: boolean;
  createdAt: string;
}

const cardStyle = `
  !rounded-2xl
  !border-slate-200
  dark:!border-slate-800
  !bg-white
  dark:!bg-slate-900
  !shadow-sm
`;

const primaryButton = `
  !bg-emerald-600
  hover:!bg-emerald-700
  !border-emerald-600
  !text-white
  !rounded-xl
  !font-semibold
`;

function SectionHeader({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl">
          {icon}
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white m-0">{title}</h3>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-0">{description}</p>
        </div>
      </div>

      {action}
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 min-w-0">
      <div className="w-9 h-9 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</p>

        <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 break-all">
          {value || "-"}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();

  const [devices, setDevices] = useState<Device[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingAccount, setLoadingAccount] = useState(true);

  const [accountInfo, setAccountInfo] = useState<any>(null);
  const [quotaInfo, setQuotaInfo] = useState<any>(null);

  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordForm] = Form.useForm();

  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testingDevice, setTestingDevice] = useState<Device | null>(null);

  const [testTargetNumber, setTestTargetNumber] = useState("");
  const [testMessage, setTestMessage] = useState("");
  const [testingLoading, setTestingLoading] = useState(false);

  const [testResult, setTestResult] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [disconnectingId, setDisconnectingId] = useState<number | null>(null);

  useEffect(() => {
    fetchActiveDevices();
    fetchAccountData();
  }, []);

  const fetchAccountData = async () => {
    setLoadingAccount(true);

    try {
      const [meRes, statsRes] = await Promise.all([
        axiosInstance.get("/auth/me"),
        axiosInstance.get("/v1/dashboard/stats").catch(() => ({ data: null })),
      ]);

      setAccountInfo(meRes.data || null);
      setQuotaInfo(statsRes?.data?.tierQuota || null);
    } catch (error) {
      console.error("Failed to fetch account info", error);
      message.error("Gagal memuat informasi akun.");
    } finally {
      setLoadingAccount(false);
    }
  };

  const fetchActiveDevices = async () => {
    try {
      setLoadingInitial(true);

      const res = await axiosInstance.get("/v1/devices");

      const activeDevices = (res.data || []).filter((device: Device) =>
        ["READY", "CONNECTED"].includes((device.status || "").toUpperCase()),
      );

      setDevices(activeDevices);
    } catch (error) {
      console.error("Failed to fetch devices", error);
      message.error("Gagal memuat perangkat aktif.");
    } finally {
      setLoadingInitial(false);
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

  const handleOpenTestModal = (device: Device) => {
    setTestingDevice(device);
    setTestTargetNumber(device.phoneNumber || "");

    setTestMessage(`Test koneksi Zelvira WA Gateway dari perangkat "${device.name}".`);

    setTestResult(null);
    setTestModalOpen(true);
  };

  const handleRunTest = async () => {
    if (!testingDevice) return;

    if (!testTargetNumber.trim()) {
      message.warning("Masukkan nomor WhatsApp tujuan.");
      return;
    }

    if (!testMessage.trim()) {
      message.warning("Masukkan isi pesan test.");
      return;
    }

    setTestingLoading(true);
    setTestResult(null);

    try {
      const res = await axiosInstance.post(`/v1/devices/${testingDevice.id}/test`, {
        targetNumber: testTargetNumber.trim(),
        message: testMessage.trim(),
      });

      setTestResult({
        type: "success",
        text: res.data?.message || "Permintaan pengiriman pesan test berhasil.",
      });

      message.success("Test WA Gateway berhasil!");
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.message ||
        "Gagal menghubungi WA Gateway. Pastikan sesi WhatsApp sudah READY.";

      setTestResult({
        type: "error",
        text: errMsg,
      });

      message.error(errMsg);
    } finally {
      setTestingLoading(false);
    }
  };

  const handleDisconnect = async (id: number) => {
    setDisconnectingId(id);

    try {
      await axiosInstance.delete(`/v1/devices/${id}`);

      message.success("Perangkat berhasil diputuskan dan dihapus.");

      await fetchActiveDevices();
    } catch (error) {
      message.error("Gagal memutuskan perangkat.");
    } finally {
      setDisconnectingId(null);
    }
  };

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(`${getApiUrl()}/v1/webhook/wa-log`);

      message.success("Webhook URL berhasil disalin!");
    } catch {
      message.error("Gagal menyalin Webhook URL.");
    }
  };

  const tierName = quotaInfo?.tierName || accountInfo?.tierName || "Free";

  const usedMessages = Number(quotaInfo?.usedMessagesThisMonth ?? 0);

  const maxMessages = Number(quotaInfo?.maxMessagesPerMonth ?? 0);

  const isUnlimited = !!quotaInfo?.unlimited || maxMessages < 0;

  const hasQuota = quotaInfo != null;

  const usagePercent =
    maxMessages > 0
      ? Math.min(100, Math.max(0, Math.round((usedMessages / maxMessages) * 100)))
      : 0;

  const formatNumber = (value: number) => new Intl.NumberFormat("id-ID").format(value);

  return (
    <div className="w-full max-w-[1400px] mx-auto space-y-6 pb-8">
      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
            <SettingOutlined />
            WORKSPACE SETTINGS
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-1">
            Pengaturan
          </h1>

          <p className="text-sm text-slate-500 dark:text-slate-400 m-0">
            Kelola akun, perangkat WhatsApp, dan keamanan Anda.
          </p>
        </div>

        <Button
          icon={<ReloadOutlined spin={loadingInitial || loadingAccount} />}
          onClick={() => {
            fetchActiveDevices();
            fetchAccountData();
          }}
          disabled={loadingInitial || loadingAccount}
          className="!rounded-xl !h-10"
        >
          Muat Ulang
        </Button>
      </div>

      {/* SUBSCRIPTION HERO */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-5 sm:p-7 shadow-lg">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/5 pointer-events-none" />

        <div className="absolute -bottom-32 right-32 w-80 h-80 rounded-full bg-emerald-400/10 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* PROFILE */}
          <div>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-3xl text-white backdrop-blur-md">
                <UserOutlined />
              </div>

              <div className="min-w-0">
                <p className="text-emerald-200 text-xs font-medium mb-1">SELAMAT DATANG</p>

                <h2 className="text-xl sm:text-2xl font-bold text-white mb-1 break-all">
                  {accountInfo?.username || "Pengguna Zelvira"}
                </h2>

                <p className="text-emerald-100/70 text-sm m-0">
                  {accountInfo?.email || "Zelvira WA Gateway"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-5">
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-white/10 border border-white/15 text-white text-xs font-semibold">
                <CrownOutlined className="!text-amber-300" />
                Paket {tierName}
              </span>

              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-white/10 text-white text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-300" />
                {devices.length} Perangkat Terhubung
              </span>
            </div>
          </div>

          {/* QUOTA */}
          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-sm text-emerald-100 font-medium">Kuota Pesan Bulan Ini</span>

              <ThunderboltOutlined className="!text-emerald-200 text-lg" />
            </div>

            <div className="flex items-end justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-3xl font-bold text-white">
                  {hasQuota ? formatNumber(usedMessages) : "-"}
                </span>

                <span className="text-sm text-emerald-100/70">
                  / {!hasQuota ? "-" : isUnlimited ? "Unlimited" : formatNumber(maxMessages)} pesan
                </span>
              </div>

              {hasQuota && !isUnlimited && (
                <span className="text-sm font-semibold text-white">{usagePercent}%</span>
              )}
            </div>

            {hasQuota && !isUnlimited && (
              <Progress
                percent={usagePercent}
                showInfo={false}
                strokeColor={usagePercent >= 90 ? "#fbbf24" : "#6ee7b7"}
                trailColor="rgba(255,255,255,0.15)"
                size={{ height: 8 }}
              />
            )}

            {isUnlimited && (
              <div className="text-xs text-emerald-100">Paket tanpa batas kuota bulanan</div>
            )}

            {!hasQuota && (
              <div className="text-xs text-emerald-100">Informasi kuota belum tersedia.</div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <span className="text-xs text-emerald-100/70">Reset setiap tanggal 1</span>

              <Button
                onClick={() => router.push("/upgrade")}
                className="!bg-white !text-emerald-800 !border-white !rounded-lg !font-semibold"
              >
                Upgrade Paket
                <ArrowRightOutlined />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* DEVICES */}
        <Card className={cardStyle} styles={{ body: { padding: 24 } }}>
          <SectionHeader
            icon={<WhatsAppOutlined />}
            title="Perangkat WhatsApp"
            description="Kelola perangkat yang sedang terhubung."
            action={
              <Tooltip title="Muat ulang perangkat">
                <Button
                  icon={<ReloadOutlined spin={loadingInitial} />}
                  onClick={fetchActiveDevices}
                  disabled={loadingInitial}
                  className="!rounded-xl"
                />
              </Tooltip>
            }
          />

          {loadingInitial ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : devices.length > 0 ? (
            <div className="space-y-3">
              {devices.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 transition-all hover:border-emerald-300 dark:hover:border-emerald-800"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative w-12 h-12 shrink-0 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-2xl text-emerald-600 dark:text-emerald-400">
                      <MobileOutlined />

                      <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white break-all">
                          {item.name}
                        </span>

                        {item.isDefault && (
                          <Tag color="blue" className="!m-0 !rounded-full !text-[10px]">
                            Default
                          </Tag>
                        )}
                      </div>

                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1 mb-2">
                        {item.phoneNumber || "Nomor belum tersedia"}
                      </p>

                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircleFilled />
                        Terhubung
                      </span>
                    </div>

                    <Popconfirm
                      title="Putuskan perangkat?"
                      description="Perangkat akan diputuskan dan dihapus dari gateway."
                      onConfirm={() => handleDisconnect(item.id)}
                      okText="Putuskan"
                      cancelText="Batal"
                      okButtonProps={{ danger: true }}
                    >
                      <Tooltip title="Putuskan perangkat">
                        <Button
                          type="text"
                          danger
                          loading={disconnectingId === item.id}
                          icon={<DisconnectOutlined />}
                          className="!rounded-lg"
                        />
                      </Tooltip>
                    </Popconfirm>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-400 truncate">Zelvira WA Gateway</span>

                    <Button
                      type="primary"
                      icon={<ThunderboltOutlined />}
                      onClick={() => handleOpenTestModal(item)}
                      className={primaryButton}
                    >
                      Test Koneksi
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/30">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Belum ada perangkat aktif
                    </p>

                    <p className="text-xs text-slate-400">
                      Hubungkan perangkat melalui menu Devices.
                    </p>
                  </div>
                }
              />
            </div>
          )}
        </Card>

        {/* ACCOUNT INFORMATION */}
        <Card className={cardStyle} styles={{ body: { padding: 24 } }}>
          <SectionHeader
            icon={<UserOutlined />}
            title="Informasi Akun"
            description="Informasi profil dan identitas bisnis Anda."
          />

          {loadingAccount ? (
            <Skeleton active paragraph={{ rows: 5 }} />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
                <InfoItem icon={<UserOutlined />} label="Username" value={accountInfo?.username} />

                <InfoItem icon={<MailOutlined />} label="Alamat Email" value={accountInfo?.email} />

                <InfoItem
                  icon={<MobileOutlined />}
                  label="Nomor WhatsApp"
                  value={accountInfo?.phoneNumber}
                />

                <InfoItem
                  icon={<BankOutlined />}
                  label="Organisasi / Bisnis"
                  value={accountInfo?.organizationName}
                />

                <InfoItem
                  icon={<SafetyCertificateOutlined />}
                  label="Role Pengguna"
                  value={
                    <Tag color="blue" className="!rounded-full !m-0">
                      {accountInfo?.role || "-"}
                    </Tag>
                  }
                />

                <InfoItem
                  icon={<CrownOutlined />}
                  label="Paket Berlangganan"
                  value={
                    <Tag color="green" className="!rounded-full !m-0 !font-semibold">
                      {tierName}
                    </Tag>
                  }
                />
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 flex items-center gap-3">
                <div
                  className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-lg ${
                    accountInfo?.isEmailVerified
                      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10"
                      : "bg-amber-100 text-amber-600 dark:bg-amber-500/10"
                  }`}
                >
                  <SafetyCertificateOutlined />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    Verifikasi Email
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                    {accountInfo?.isEmailVerified
                      ? "Alamat email Anda telah terverifikasi."
                      : "Alamat email belum terverifikasi."}
                  </p>
                </div>

                <Tag
                  color={accountInfo?.isEmailVerified ? "success" : "warning"}
                  className="!m-0 !rounded-full"
                >
                  {accountInfo?.isEmailVerified ? "Verified" : "Unverified"}
                </Tag>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* API WEBHOOK */}
      <Card className={cardStyle} styles={{ body: { padding: 24 } }}>
        <SectionHeader
          icon={<ApiOutlined />}
          title="API & Webhook"
          description="Endpoint untuk integrasi dengan aplikasi Anda."
        />

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />

            <span className="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300">
              WEBHOOK ENDPOINT
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 min-w-0 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 p-3">
              <code className="text-xs sm:text-sm font-mono text-slate-600 dark:text-slate-300 break-all">
                {`${getApiUrl()}/v1/webhook/wa-log`}
              </code>
            </div>

            <Button
              icon={<CopyOutlined />}
              onClick={handleCopyWebhook}
              className="!rounded-xl !h-11 !font-medium"
            >
              Salin URL
            </Button>
          </div>
        </div>
      </Card>

      {/* SECURITY */}
      <Card className={cardStyle} styles={{ body: { padding: 24 } }}>
        <SectionHeader
          icon={<LockOutlined />}
          title="Keamanan Akun"
          description="Perbarui password untuk menjaga keamanan akun Anda."
        />

        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handleChangePassword}
          requiredMark={false}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5">
            <Form.Item
              name="currentPassword"
              label={
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Password Lama
                </span>
              }
              rules={[
                {
                  required: true,
                  message: "Masukkan password lama",
                },
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined className="!text-slate-400" />}
                placeholder="Password lama"
                autoComplete="current-password"
                className="!rounded-xl"
              />
            </Form.Item>

            <Form.Item
              name="newPassword"
              label={
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Password Baru
                </span>
              }
              rules={[
                {
                  required: true,
                  message: "Masukkan password baru",
                },
                {
                  min: 6,
                  message: "Minimal 6 karakter",
                },
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined className="!text-slate-400" />}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                className="!rounded-xl"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label={
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Konfirmasi Password
                </span>
              }
              dependencies={["newPassword"]}
              rules={[
                {
                  required: true,
                  message: "Ulangi password baru",
                },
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
              <Input.Password
                size="large"
                prefix={<LockOutlined className="!text-slate-400" />}
                placeholder="Ulangi password baru"
                autoComplete="new-password"
                className="!rounded-xl"
              />
            </Form.Item>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800 pt-5">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <SafetyCertificateOutlined className="!text-emerald-600" />
              Gunakan password yang kuat dan unik.
            </div>

            <Button
              type="primary"
              htmlType="submit"
              icon={<LockOutlined />}
              loading={changingPassword}
              className={`${primaryButton} !h-11 !px-5`}
            >
              Simpan Password
            </Button>
          </div>
        </Form>
      </Card>

      {/* TEST CONNECTION MODAL */}
      <Modal
        title={null}
        open={testModalOpen}
        onCancel={() => {
          if (!testingLoading) {
            setTestModalOpen(false);
          }
        }}
        footer={null}
        width={500}
        centered
        closable={!testingLoading}
        maskClosable={!testingLoading}
        keyboard={!testingLoading}
        styles={{
          body: {
            paddingTop: 10,
          },
        }}
      >
        <div className="space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-3xl text-emerald-600">
              <WhatsAppOutlined />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                Test Koneksi WhatsApp
              </h3>

              <p className="text-xs text-slate-500 m-0">Pastikan perangkat dapat mengirim pesan.</p>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-900 p-4">
            <div className="flex items-center gap-3">
              <MobileOutlined className="!text-emerald-600 text-2xl" />

              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">
                  {testingDevice?.name}
                </p>

                <p className="text-xs font-mono text-slate-500 break-all m-0">
                  {testingDevice?.sessionId}
                </p>
              </div>

              <Tag color="success" className="!rounded-full !m-0">
                Connected
              </Tag>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Nomor WhatsApp Tujuan
            </label>

            <Input
              size="large"
              prefix={<WhatsAppOutlined className="!text-emerald-600" />}
              placeholder="Contoh: 6281234567890"
              value={testTargetNumber}
              onChange={(e) => setTestTargetNumber(e.target.value)}
              disabled={testingLoading}
              className="!rounded-xl"
            />

            <p className="text-xs text-slate-400 mt-2 mb-0">
              Gunakan nomor sendiri atau nomor yang telah memberikan izin menerima pesan.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Isi Pesan Test
            </label>

            <Input.TextArea
              rows={4}
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              disabled={testingLoading}
              placeholder="Tulis pesan test Anda..."
              className="!rounded-xl"
              showCount
            />
          </div>

          {testResult && (
            <Alert
              type={testResult.type}
              showIcon
              message={testResult.type === "success" ? "Test Berhasil" : "Test Gagal"}
              description={testResult.text}
              className="!rounded-xl"
            />
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              size="large"
              onClick={() => setTestModalOpen(false)}
              disabled={testingLoading}
              className="!rounded-xl"
            >
              Tutup
            </Button>

            <Button
              size="large"
              type="primary"
              icon={<SendOutlined />}
              loading={testingLoading}
              onClick={handleRunTest}
              className={primaryButton}
            >
              Kirim Pesan Test
            </Button>
          </div>
        </div>
      </Modal>

      {/* FOOTER */}
      <div className="flex items-center justify-center gap-2 py-3">
        <SafetyCertificateOutlined className="!text-emerald-600" />

        <span className="text-xs text-slate-400">
          Zelvira WA Gateway · PT. Zelvira Global Indonesia
        </span>
      </div>
    </div>
  );
}
