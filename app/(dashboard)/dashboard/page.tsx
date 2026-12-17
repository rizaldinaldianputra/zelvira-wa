"use client";

import React, { useEffect, useState } from "react";
import { Row, Col, Card, Tag, Typography, Progress, Table, Button, Modal, Alert } from "antd";
import {
  ContactsOutlined,
  NotificationOutlined,
  SendOutlined,
  ScheduleOutlined,
  WhatsAppOutlined,
  ArrowRightOutlined,
  CrownOutlined,
  MobileOutlined,
  RobotOutlined,
  BarChartOutlined,
  PieChartOutlined,
  RiseOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
  RocketOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import { useAuthStore } from "@/store/auth.store";
import { apiClient } from "@/lib/axios";

const { Title, Text } = Typography;

const fetchDashboardStats = async () => {
  try {
    const res = await apiClient.get("/v1/dashboard/stats");
    return res.data;
  } catch (error) {
    console.error("Failed to fetch dashboard stats", error);
    return {
      totalContacts: 0,
      totalCampaigns: 0,
      messagesSentToday: 0,
      failedMessages: 0,
      activeSchedules: 0,
      waStatus: "disconnected",
      recentCampaigns: [],
      tierQuota: null,
    };
  }
};

export default function DashboardPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [mounted, setMounted] = useState(false);
  const [quotaModalDismissed, setQuotaModalDismissed] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchDashboardStats,
  });

  const tierQuota = stats?.tierQuota;
  const tierName =
    tierQuota?.tierName || (user as any)?.tierName || (user as any)?.tier?.name || "Free";
  const isUnlimitedTier = Boolean(tierQuota?.unlimited);

  const quotaCards = [
    {
      label: "Pesan / Bulan",
      used: tierQuota?.usedMessagesThisMonth ?? 0,
      max: tierQuota?.maxMessagesPerMonth,
      icon: <SendOutlined />,
      gradient: "from-emerald-500 to-teal-600",
      subTextClass: "text-emerald-100",
    },
    {
      label: "Total Kontak",
      used: tierQuota?.usedContacts ?? stats?.totalContacts ?? 0,
      max: tierQuota?.maxContacts,
      icon: <ContactsOutlined />,
      gradient: "from-blue-500 to-indigo-600",
      subTextClass: "text-blue-100",
    },
    {
      label: "Perangkat WA",
      used: tierQuota?.usedDevices ?? 0,
      max: tierQuota?.maxDevices,
      icon: <MobileOutlined />,
      gradient: "from-violet-500 to-purple-600",
      subTextClass: "text-violet-100",
    },
    {
      label: "Campaign Aktif",
      used: tierQuota?.usedActiveCampaigns ?? 0,
      max: tierQuota?.maxActiveCampaigns,
      icon: <NotificationOutlined />,
      gradient: "from-amber-500 to-orange-600",
      subTextClass: "text-amber-100",
    },
    {
      label: "Auto-Responder",
      used: tierQuota?.usedAutoResponderRules ?? 0,
      max: tierQuota?.maxAutoResponderRules,
      icon: <RobotOutlined />,
      gradient: "from-cyan-500 to-sky-600",
      subTextClass: "text-cyan-100",
    },
  ];

  // Diagram 1: Core Metrics Bar Chart
  const coreMetricsData = [
    { name: "Contacts", value: stats?.totalContacts ?? 0, fill: "#3b82f6" },
    { name: "Sent Today", value: stats?.messagesSentToday ?? 0, fill: "#10b981" },
    { name: "Failed", value: stats?.failedMessages ?? 0, fill: "#f43f5e" },
    { name: "Campaigns", value: stats?.totalCampaigns ?? 0, fill: "#8b5cf6" },
    { name: "Schedules", value: stats?.activeSchedules ?? 0, fill: "#f59e0b" },
  ];

  // Diagram 2: Delivery Ratio Donut Chart
  const sentToday = stats?.messagesSentToday ?? 0;
  const failedTotal = stats?.failedMessages ?? 0;
  const deliveryTotal = sentToday + failedTotal;
  const successRate = deliveryTotal > 0 ? Math.round((sentToday / deliveryTotal) * 100) : 100;
  const deliveryPieData =
    deliveryTotal > 0
      ? [
          { name: "Terkirim Hari Ini", value: sentToday, color: "#10b981" },
          { name: "Gagal", value: failedTotal, color: "#f43f5e" },
        ]
      : [{ name: "Belum Ada Data", value: 1, color: "#94a3b8" }];

  // Diagram 3: Recent Campaign Performance Area/Bar Chart
  const campaignChartData = (stats?.recentCampaigns || []).map((c: any) => ({
    name: c.name?.length > 14 ? c.name.slice(0, 14) + "…" : c.name || "Campaign",
    Terkirim: c.sent || 0,
    Target: c.total || 0,
  }));

  // Diagram 4: Tier Quota Utilization (%)
  const quotaUtilizationData = quotaCards.map((q) => {
    const unlimited = isUnlimitedTier || q.max === null || q.max === undefined || q.max < 0;
    const pct = !unlimited && q.max > 0 ? Math.min(100, Math.round((q.used / q.max) * 100)) : 0;
    return {
      name: q.label.replace("Total ", ""),
      Pemakaian: pct,
      used: q.used,
      maxLabel: unlimited ? "∞" : q.max,
    };
  });

  const exceededQuotas = !isUnlimitedTier
    ? quotaCards.filter(
        (q) =>
          q.label === "Pesan / Bulan" &&
          q.max !== null &&
          q.max !== undefined &&
          q.max > 0 &&
          q.used >= q.max
      )
    : [];
  const showQuotaExceededModal = !isLoading && exceededQuotas.length > 0 && !quotaModalDismissed;

  const columns = [
    {
      title: <span className="font-semibold text-white">Campaign Name</span>,
      dataIndex: "name",
      key: "name",
      className: "font-semibold text-slate-800 dark:text-slate-200",
    },
    {
      title: <span className="font-semibold text-white">Type</span>,
      dataIndex: "type",
      key: "type",
      render: (type: string) => <Tag color="green">{type}</Tag>,
    },
    {
      title: <span className="font-semibold text-white">Progress</span>,
      key: "progress",
      render: (_: any, record: any) => {
        const percent = record.total > 0 ? Math.round((record.sent / record.total) * 100) : 0;
        return (
          <div className="w-full max-w-xs">
            <div className="flex justify-between mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>
                {record.sent} / {record.total} Sent
              </span>
              <span>{percent}%</span>
            </div>
            <Progress
              percent={percent}
              size="small"
              strokeColor={{ "0%": "#16a34a", "100%": "#10b981" }}
              showInfo={false}
            />
          </div>
        );
      },
    },
    {
      title: <span className="font-semibold text-white">Status</span>,
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const colors: Record<string, string> = {
          running: "processing",
          completed: "success",
          scheduled: "warning",
          paused: "orange",
        };
        return (
          <Tag
            color={colors[status] || "default"}
            className="capitalize font-medium px-2 py-0.5 rounded"
          >
            {status}
          </Tag>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Title
            level={2}
            className="!mb-0 !text-2xl sm:!text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight"
          >
            Broadcast Dashboard
          </Title>
          <Text className="text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider text-xs">
            WhatsApp Campaign &amp; Tier Quota Analytics
          </Text>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Tag
            icon={<CrownOutlined className="!text-amber-600 dark:!text-amber-400" />}
            className="
    !m-0
    !inline-flex items-center gap-2
    !rounded-full
    !px-4 !py-1.5
    !border !border-amber-200
    !bg-gradient-to-r !from-amber-50 !to-yellow-100
    !text-amber-800
    !text-sm !font-medium
    shadow-sm
    transition-all duration-300
    hover:shadow-md
    dark:!border-amber-500/30
    dark:!from-amber-500/10
    dark:!to-yellow-500/10
    dark:!text-amber-400
  "
          >
            <span className="font-semibold">{tierName}</span>
          </Tag>
        </div>
      </div>

      {!isLoading && exceededQuotas.length > 0 && (
        <Alert
          type="error"
          showIcon
          className="rounded-2xl"
          message="Kuota Pesan Bulanan Sudah Maksimal — Tidak Bisa Kirim Pesan Lagi"
          description="Kuota pesan Anda bulan ini telah habis. Kuota akan otomatis direset setiap tanggal 1 bulan berikutnya, atau lakukan Upgrade Tier untuk langsung mengirim pesan kembali."
          action={
            <Button
              type="primary"
              danger
              size="small"
              icon={<RocketOutlined />}
              onClick={() => router.push("/upgrade")}
            >
              Upgrade Tier
            </Button>
          }
        />
      )}

      {/* Gradient Tier Quota Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Kuota &amp; Batasan Paket ({tierName})
          </span>
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {isUnlimitedTier ? "Akses Unlimited" : "Realtime Usage"}
          </span>
        </div>
        <Row gutter={[20, 20]}>
          {quotaCards.map((card, idx) => {
            const unlimited =
              isUnlimitedTier || card.max === null || card.max === undefined || card.max < 0;
            const maxVal = card.max ?? 0;
            const percent =
              !unlimited && maxVal > 0 ? Math.min(100, Math.round((card.used / maxVal) * 100)) : 0;
            const lgSpan = idx < 3 ? 8 : 12;

            return (
              <Col xs={24} sm={12} lg={lgSpan} key={card.label}>
                <div
                  className={`shadow-md rounded-2xl bg-gradient-to-br ${card.gradient} text-white p-6 overflow-hidden relative min-h-[120px] flex flex-col justify-between transition-all duration-300 hover:scale-[1.02]`}
                >
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/15 text-7xl pointer-events-none">
                    {card.icon}
                  </div>
                  <div className="relative z-10">
                    <span
                      className={`font-semibold uppercase tracking-wide text-xs ${card.subTextClass}`}
                    >
                      {card.label}
                    </span>
                    <div className="text-3xl font-extrabold mt-1 flex items-baseline gap-1.5">
                      <span>{isLoading ? "..." : card.used}</span>
                      <span className="text-sm font-semibold text-white/80">
                        / {unlimited ? "∞" : maxVal}
                      </span>
                    </div>
                  </div>
                  <div className="relative z-10 mt-3">
                    {unlimited ? (
                      <span className="text-[11px] font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
                        Unlimited
                      </span>
                    ) : (
                      <div className="w-full bg-black/20 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            percent >= 95 ? "bg-rose-200" : "bg-white"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Col>
            );
          })}
        </Row>
      </div>

      {/* Charts / Diagrams Grid */}
      <Row gutter={[20, 20]}>
        {/* Diagram 1: Core Metrics Overview Bar Chart */}
        <Col xs={24} lg={14}>
          <Card
            className="shadow-sm border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 h-full"
            styles={{ body: { padding: "20px" } }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg">
                  <BarChartOutlined />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 m-0">
                    Diagram Statistik Utama
                  </h3>
                  <p className="text-xs text-slate-400 m-0">
                    Contacts, Campaigns, Sent Today, Failed &amp; Active Schedules
                  </p>
                </div>
              </div>
            </div>

            <div className="h-[260px] w-full">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={coreMetricsData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "none",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      }}
                    />
                    <Bar dataKey="value" name="Jumlah" radius={[8, 8, 0, 0]} maxBarSize={52}>
                      {coreMetricsData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </Col>

        {/* Diagram 2: Delivery Success vs Failed Donut Chart */}
        <Col xs={24} lg={10}>
          <Card
            className="shadow-sm border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 h-full"
            styles={{ body: { padding: "20px" } }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center text-lg">
                  <PieChartOutlined />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 m-0">
                    Rasio Terkirim vs Gagal
                  </h3>
                  <p className="text-xs text-slate-400 m-0">
                    Sent Today ({sentToday}) vs Failed ({failedTotal})
                  </p>
                </div>
              </div>
              <Tag color={successRate >= 80 ? "success" : "warning"} className="font-bold m-0">
                {successRate}% Sukses
              </Tag>
            </div>

            <div className="h-[260px] w-full relative">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deliveryPieData}
                      cx="50%"
                      cy="48%"
                      innerRadius={58}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {deliveryPieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "none",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      }}
                    />
                    <Legend verticalAlign="bottom" height={32} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </Col>

        {/* Diagram 3: Recent Campaign Performance Area Chart */}
        <Col xs={24} lg={12}>
          <Card
            className="shadow-sm border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 h-full"
            styles={{ body: { padding: "20px" } }}
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-lg">
                <RiseOutlined />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 m-0">
                  Grafik Performa Campaign
                </h3>
                <p className="text-xs text-slate-400 m-0">
                  Perbandingan pesan terkirim vs target pada campaign terbaru
                </p>
              </div>
            </div>

            <div className="h-[250px] w-full">
              {mounted && campaignChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={campaignChartData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="sentGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
                      </linearGradient>
                      <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "none",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="Target"
                      stroke="#6366f1"
                      fillOpacity={1}
                      fill="url(#targetGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="Terkirim"
                      stroke="#10b981"
                      fillOpacity={1}
                      fill="url(#sentGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  Belum ada data campaign untuk ditampilkan.
                </div>
              )}
            </div>
          </Card>
        </Col>

        {/* Diagram 4: Tier Quota Utilization (%) */}
        <Col xs={24} lg={12}>
          <Card
            className="shadow-sm border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 h-full"
            styles={{ body: { padding: "20px" } }}
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center text-lg">
                <SafetyCertificateOutlined />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 m-0">
                  Utilisasi Kuota Tier (%)
                </h3>
                <p className="text-xs text-slate-400 m-0">
                  Persentase pemakaian batas maksimal paket {tierName}
                </p>
              </div>
            </div>

            <div className="h-[250px] w-full">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={quotaUtilizationData}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                    <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={105} tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(val: any, _name: any, props: any) => [
                        `${val}% (${props.payload.used} / ${props.payload.maxLabel})`,
                        "Pemakaian",
                      ]}
                      contentStyle={{
                        borderRadius: 12,
                        border: "none",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      }}
                    />
                    <Bar dataKey="Pemakaian" fill="#10b981" radius={[0, 8, 8, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Recent Activity Table */}
      <Card
        className="shadow-sm border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 transition-colors duration-300"
        styles={{ body: { padding: "20px" } }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">
              Recent Broadcasts
            </h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium m-0">
              Monitoring your latest message performance
            </p>
          </div>
          <Button
            type="link"
            onClick={() => router.push("/campaigns")}
            className="!px-0 sm:!px-2 font-semibold !text-emerald-600 dark:!text-emerald-400 flex items-center gap-1"
          >
            View All Campaigns <ArrowRightOutlined className="text-xs" />
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={stats?.recentCampaigns}
          rowKey="id"
          pagination={false}
          loading={isLoading}
          scroll={{ x: 650 }}
          className="border-none [&_.ant-table-thead_th]:!text-white"
        />
      </Card>

      <Modal
        open={showQuotaExceededModal}
        onCancel={() => setQuotaModalDismissed(true)}
        centered
        width={520}
        title={
          <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-bold">
            <WarningOutlined className="text-xl" />
            <span>Kuota Paket {tierName} Telah Mencapai Batas</span>
          </div>
        }
        footer={
          <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
            <Button
              size="large"
              icon={<ClockCircleOutlined />}
              onClick={() => setQuotaModalDismissed(true)}
              className="rounded-xl"
            >
              Tunggu 1 Bulan ke Depan
            </Button>
            <Button
              type="primary"
              size="large"
              icon={<RocketOutlined />}
              onClick={() => router.push("/upgrade")}
              className="btn-primary-gradient border-0 rounded-xl font-bold"
            >
              Upgrade Tier Sekarang
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-2">
          <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
            Pemakaian kuota akun Anda saat ini sudah mencapai batas maksimal pada paket{" "}
            <strong>{tierName}</strong>:
          </p>
          <div className="space-y-2">
            {exceededQuotas.map((q) => (
              <div
                key={q.label}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-sm"
              >
                <span className="font-semibold text-rose-700 dark:text-rose-300">{q.label}</span>
                <span className="font-bold font-mono text-rose-700 dark:text-rose-300">
                  {q.used} / {q.max}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
            Anda dapat menunggu reset kuota bulanan pada bulan berikutnya, atau melakukan{" "}
            <strong>Upgrade Tier</strong> untuk langsung membuka kapasitas yang lebih besar.
          </p>
        </div>
      </Modal>
    </div>
  );
}
