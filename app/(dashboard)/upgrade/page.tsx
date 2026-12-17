"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Card, Row, Col, Button, Tag, Typography, Table, Space, App, Spin } from "antd";
import {
  CrownOutlined,
  CheckCircleFilled,
  RocketOutlined,
  SyncOutlined,
  HistoryOutlined,
} from "@ant-design/icons";
import { useSearchParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/axios";
import { useAuthStore } from "@/store/auth.store";

const { Title, Text } = Typography;

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: (result: any) => void;
          onPending?: (result: any) => void;
          onError?: (result: any) => void;
          onClose?: () => void;
        },
      ) => void;
    };
  }
}

interface TierPlan {
  id: number;
  name: string;
  price?: number | null;
  description?: string | null;
  maxDevices?: number | null;
  maxConnects?: number | null;
  maxContacts?: number | null;
  maxMessagesPerMonth?: number | null;
  maxSends?: number | null;
  maxActiveCampaigns?: number | null;
  maxAutoResponderRules?: number | null;
  accessibleMenus?: string[];
}

interface PaymentTx {
  id: number;
  orderId: string;
  targetTierName: string;
  amount: number;
  status: string;
  snapToken?: string;
  redirectUrl?: string;
  createdAt: string;
  paidAt?: string;
}

function loadSnapScript(clientKey: string, isProduction: boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("No window"));
    if (window.snap) return resolve();

    const scriptId = "midtrans-snap-script";
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed loading Midtrans Snap")));
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute("data-client-key", clientKey);
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Gagal memuat Midtrans Snap"));
    document.body.appendChild(script);
  });
}

export default function UpgradePage() {
  const { message } = App.useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { token, user, setAuth } = useAuthStore();

  const [plans, setPlans] = useState<TierPlan[]>([]);
  const [history, setHistory] = useState<PaymentTx[]>([]);
  const [midtransCfg, setMidtransCfg] = useState<{ clientKey: string; isProduction: boolean } | null>(null);
  const [liveTierName, setLiveTierName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingTierId, setProcessingTierId] = useState<number | null>(null);
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [resumingOrderId, setResumingOrderId] = useState<string | null>(null);

  const currentTierName =
    liveTierName || (user as any)?.tierName || (user as any)?.tier?.name || "Free";

  const refreshUserProfile = useCallback(async () => {
    try {
      const meRes = await apiClient.get("/auth/me");
      if (meRes.data && token) {
        setAuth(token, meRes.data);
      }
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    } catch {
      // ignore
    }
  }, [token, setAuth, queryClient]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [plansRes, historyRes, statsRes, cfgRes] = await Promise.all([
        apiClient.get("/v1/payments/plans"),
        apiClient.get("/v1/payments/history"),
        apiClient.get("/v1/dashboard/stats").catch(() => ({ data: null })),
        apiClient.get("/v1/payments/config").catch(() => ({ data: null })),
      ]);
      const sortedPlans = [...(plansRes.data || [])].sort(
        (a: TierPlan, b: TierPlan) => (a.price || 0) - (b.price || 0),
      );
      setPlans(sortedPlans);
      setHistory(historyRes.data || []);
      if (statsRes?.data?.tierQuota?.tierName) {
        setLiveTierName(statsRes.data.tierQuota.tierName);
      }
      if (cfgRes?.data?.clientKey) {
        setMidtransCfg(cfgRes.data);
      }
    } catch {
      message.error("Gagal memuat daftar paket upgrade");
    } finally {
      setLoading(false);
    }
  }, [message]);

  const handleCheckStatus = useCallback(
    async (orderId: string) => {
      setCheckingOrderId(orderId);
      try {
        const res = await apiClient.post(`/v1/payments/check/${orderId}`);
        if (res.data?.status === "PAID") {
          message.success(res.data?.message || "Pembayaran berhasil! Tier Anda telah diperbarui.");
          await refreshUserProfile();
          await loadData();
        } else {
          message.info(res.data?.message || "Pembayaran masih menunggu konfirmasi.");
          await loadData();
        }
      } catch (err: any) {
        message.error(err?.response?.data?.message || "Gagal memeriksa status pembayaran");
      } finally {
        setCheckingOrderId(null);
      }
    },
    [message, refreshUserProfile, loadData],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const orderId = searchParams?.get("order_id");
    if (orderId) {
      handleCheckStatus(orderId);
    }
  }, [searchParams, handleCheckStatus]);

  const handleResumePayment = async (tx: PaymentTx) => {
    setResumingOrderId(tx.orderId);
    try {
      const checkRes = await apiClient.post(`/v1/payments/check/${tx.orderId}`);
      const liveStatus = checkRes.data?.status;
      if (liveStatus === "PAID") {
        message.success(checkRes.data?.message || "Pembayaran sudah berhasil! Tier Anda aktif.");
        await refreshUserProfile();
        await loadData();
        return;
      }
      if (liveStatus === "EXPIRED" || liveStatus === "FAILED") {
        message.warning(checkRes.data?.message || "Transaksi sudah kedaluwarsa/gagal. Silakan buat transaksi baru.");
        await loadData();
        return;
      }

      const clientKey = midtransCfg?.clientKey;
      const isProduction = midtransCfg?.isProduction ?? true;
      if (tx.snapToken && clientKey) {
        try {
          await loadSnapScript(clientKey, Boolean(isProduction));
          if (window.snap) {
            window.snap.pay(tx.snapToken, {
              onSuccess: async () => {
                await handleCheckStatus(tx.orderId);
              },
              onPending: async () => {
                message.info("Menunggu penyelesaian pembayaran...");
                await loadData();
              },
              onError: () => {
                message.error("Pembayaran gagal diproses oleh Midtrans.");
              },
              onClose: () => {
                loadData();
              },
            });
            return;
          }
        } catch {
          // fallback to redirectUrl
        }
      }

      if (tx.redirectUrl) {
        window.open(tx.redirectUrl, "_blank", "noopener,noreferrer");
        message.info("Silakan selesaikan pembayaran di tab Midtrans yang terbuka.");
      } else {
        message.error("Link pembayaran tidak tersedia. Silakan buat transaksi baru.");
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || "Gagal membuka kembali pembayaran");
    } finally {
      setResumingOrderId(null);
    }
  };

  const handleUpgrade = async (plan: TierPlan) => {
    setProcessingTierId(plan.id);
    try {
      const res = await apiClient.post("/v1/payments/upgrade", { tierId: plan.id });
      const data = res.data || {};

      const { orderId, snapToken, redirectUrl, clientKey, isProduction } = data;
      if (snapToken && clientKey) {
        try {
          await loadSnapScript(clientKey, Boolean(isProduction));
          if (window.snap) {
            window.snap.pay(snapToken, {
              onSuccess: async () => {
                await handleCheckStatus(orderId);
              },
              onPending: async () => {
                message.info("Menunggu penyelesaian pembayaran...");
                await loadData();
              },
              onError: () => {
                message.error("Pembayaran gagal diproses oleh Midtrans.");
              },
              onClose: () => {
                loadData();
              },
            });
            return;
          }
        } catch {
          // Fallback to redirectUrl below
        }
      }

      if (redirectUrl) {
        window.open(redirectUrl, "_blank", "noopener,noreferrer");
        message.info(
          "Silakan selesaikan pembayaran pada tab Midtrans yang terbuka, lalu klik Cek Status.",
        );
        await loadData();
      } else {
        message.error("Token pembayaran Midtrans tidak tersedia.");
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || "Gagal membuat transaksi pembayaran");
    } finally {
      setProcessingTierId(null);
    }
  };

  const formatLimit = (val?: number | null) => {
    if (val === null || val === undefined || val < 0) return "Unlimited";
    return val.toLocaleString("id-ID");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <Title
            level={2}
            className="!mb-0 !text-2xl sm:!text-3xl font-extrabold text-slate-800 dark:text-white"
          >
            Upgrade Paket &amp; Kuota
          </Title>
          <Text className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
            Tingkatkan kapasitas pesan bulanan, kontak, dan perangkat WhatsApp dengan pembayaran
            otomatis via Midtrans
          </Text>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Spin size="large" />
        </div>
      ) : (
        <Row gutter={[20, 20]}>
          {plans.map((plan) => {
            const isCurrent = currentTierName.toLowerCase() === plan.name.toLowerCase();
            const price = plan.price || 0;
            const maxMsg = plan.maxMessagesPerMonth ?? plan.maxSends;
            const maxDev = plan.maxDevices ?? plan.maxConnects;

            return (
              <Col xs={24} md={12} lg={8} key={plan.id}>
                <Card
                  className={`h-full rounded-2xl transition-all duration-300 ${
                    isCurrent
                      ? "border-2 border-emerald-500 shadow-lg bg-emerald-50/30 dark:bg-emerald-950/20"
                      : "border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md bg-white dark:bg-slate-900"
                  }`}
                  styles={{
                    body: {
                      padding: "24px",
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                    },
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xl font-extrabold text-slate-800 dark:text-white">
                      {plan.name}
                    </span>
                    {isCurrent && (
                      <Tag color="success" className="font-bold m-0">
                        Aktif
                      </Tag>
                    )}
                  </div>

                  {plan.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                      {plan.description}
                    </p>
                  )}

                  <div className="mb-5">
                    {price <= 0 ? (
                      <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                        Gratis
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                          Rp {price.toLocaleString("id-ID")}
                        </span>
                        <span className="text-xs text-slate-400">/ bulan</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 flex-1 mb-6">
                    <div className="flex items-center gap-2">
                      <CheckCircleFilled className="text-emerald-500" />
                      <span>
                        Pesan / Bulan: <strong>{formatLimit(maxMsg)}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircleFilled className="text-emerald-500" />
                      <span>
                        Maksimal Kontak: <strong>{formatLimit(plan.maxContacts)}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircleFilled className="text-emerald-500" />
                      <span>
                        Perangkat WA: <strong>{formatLimit(maxDev)}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircleFilled className="text-emerald-500" />
                      <span>
                        Campaign Aktif: <strong>{formatLimit(plan.maxActiveCampaigns)}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircleFilled className="text-emerald-500" />
                      <span>
                        Auto-Responder: <strong>{formatLimit(plan.maxAutoResponderRules)}</strong>
                      </span>
                    </div>
                  </div>

                  <Button
                    type={isCurrent ? "default" : "primary"}
                    size="large"
                    block
                    icon={<RocketOutlined />}
                    disabled={isCurrent || price <= 0}
                    loading={processingTierId === plan.id}
                    onClick={() => handleUpgrade(plan)}
                    className={`!h-11 !rounded-xl font-bold ${
                      !isCurrent && price > 0 ? "btn-primary-gradient border-0 shadow-md" : ""
                    }`}
                  >
                    {isCurrent
                      ? "Paket Saat Ini"
                      : price <= 0
                        ? "Paket Dasar (Gratis)"
                        : "Upgrade via Midtrans"}
                  </Button>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      {/* Payment History */}
      <Card
        className="shadow-sm rounded-2xl border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
        styles={{ body: { padding: "20px" } }}
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <HistoryOutlined className="text-emerald-600 text-lg" />
            <h3 className="text-base font-bold text-slate-800 dark:text-white m-0">
              Riwayat Transaksi Upgrade
            </h3>
          </div>
          <Button size="small" icon={<SyncOutlined />} onClick={loadData}>
            Refresh
          </Button>
        </div>

        <Table
          rowKey="id"
          dataSource={history}
          pagination={{ pageSize: 5 }}
          scroll={{ x: 650 }}
          size="small"
          columns={[
            {
              title: "Order ID",
              dataIndex: "orderId",
              key: "orderId",
              render: (v: string) => <span className="font-mono text-xs">{v}</span>,
            },
            {
              title: "Target Tier",
              dataIndex: "targetTierName",
              key: "targetTierName",
              render: (v: string) => <Tag color="blue">{v}</Tag>,
            },
            {
              title: "Nominal",
              dataIndex: "amount",
              key: "amount",
              render: (v: number) => `Rp ${(v || 0).toLocaleString("id-ID")}`,
            },
            {
              title: "Status",
              dataIndex: "status",
              key: "status",
              render: (st: string) => {
                const color = st === "PAID" ? "success" : st === "PENDING" ? "warning" : "error";
                return <Tag color={color}>{st}</Tag>;
              },
            },
            {
              title: "Tanggal",
              dataIndex: "createdAt",
              key: "createdAt",
              render: (d: string) => (d ? new Date(d).toLocaleString("id-ID") : "-"),
            },
            {
              title: "Aksi",
              key: "action",
              render: (_: any, tx: PaymentTx) =>
                tx.status === "PENDING" ? (
                  <Space wrap>
                    {(tx.snapToken || tx.redirectUrl) && (
                      <Button
                        size="small"
                        type="primary"
                        loading={resumingOrderId === tx.orderId}
                        onClick={() => handleResumePayment(tx)}
                        className="btn-primary-gradient border-0"
                      >
                        Lanjutkan Bayar
                      </Button>
                    )}
                    <Button
                      size="small"
                      type="primary"
                      ghost
                      loading={checkingOrderId === tx.orderId}
                      onClick={() => handleCheckStatus(tx.orderId)}
                    >
                      Cek Status
                    </Button>
                  </Space>
                ) : (
                  <span className="text-xs text-slate-400">-</span>
                ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
