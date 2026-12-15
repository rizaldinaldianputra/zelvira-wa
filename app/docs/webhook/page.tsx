"use client";
import { ClientNavbar } from "@/components/layout/ClientNavbar";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftOutlined,
  CopyOutlined,
  CheckOutlined,
  ApiOutlined,
  CheckCircleFilled,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";

export default function WebhookDocsPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const webhookEvents = [
    {
      id: "message-create",
      event: "message_create",
      title: "Pesan Masuk (Inbound Message)",
      description:
        "Ditembakkan setiap kali ada pesan teks atau media baru yang diterima oleh nomor WhatsApp Anda.",
      payload: `{
  "event": "message_create",
  "sessionId": "zelvira_sales_01",
  "messageId": "wamid.HBgLMjY4OTg3NjU0MzIxMB...",
  "from": "6289876543210@c.us",
  "senderName": "Ahmad Dani",
  "body": "Halo min, mau tanya apakah paket bundling masih tersedia?",
  "hasMedia": false,
  "timestamp": 1732271800,
  "isGroup": false
}`,
    },
    {
      id: "message-ack",
      event: "message_ack",
      title: "Status Tanda Centang (Delivery & Read Callback)",
      description:
        "Ditembakkan saat status pesan berubah (1 = Terkirim ke server, 2 = Diterima di ponsel/Delivered, 3 = Dibaca/Read).",
      payload: `{
  "event": "message_ack",
  "sessionId": "zelvira_sales_01",
  "messageId": "msg_90ab31e84",
  "recipient": "6281234567890@c.us",
  "ack": 3,
  "status": "READ",
  "timestamp": "2026-11-22T10:35:12.000Z"
}`,
    },
    {
      id: "session-status",
      event: "session_status",
      title: "Perubahan Status Sesi WhatsApp",
      description:
        "Ditembakkan saat status perangkat berubah (AUTHENTICATED, QR_READY, DISCONNECTED).",
      payload: `{
  "event": "session_status",
  "sessionId": "zelvira_sales_01",
  "phone": "6281234567890",
  "status": "AUTHENTICATED",
  "timestamp": "2026-11-22T09:00:00.000Z"
}`,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Top Navbar */}
      <ClientNavbar />

      <main className="pt-28 pb-24 px-6 max-w-7xl mx-auto">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-cyan-500/10 text-blue-700 dark:text-cyan-400 text-xs font-black uppercase tracking-wider mb-4 border border-blue-200 dark:border-cyan-500/20">
              <ApiOutlined /> REAL-TIME EVENT STREAM
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">
              Dokumentasi Webhook Integration
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed">
              Konfigurasikan endpoint URL di Dashboard Admin Anda untuk menerima event real-time seperti pesan masuk dari pelanggan, perubahan centang pesan (Delivered & Read), serta status koneksi perangkat.
            </p>
          </div>

          {/* Setup Guide Box */}
          <div className="bg-white dark:bg-[#070b16] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-white/10 shadow-xl mb-10">
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-4">
              Cara Mengaktifkan Webhook
            </h3>
            <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400 font-medium">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-cyan-500/20 text-blue-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  Buka menu <strong className="text-slate-900 dark:text-white">Settings</strong> di Dashboard Admin ZelviraWA.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-cyan-500/20 text-blue-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  Masukkan public URL server Anda (contoh: <code className="bg-slate-100 dark:bg-black/40 px-2 py-0.5 rounded text-xs font-mono">https://api.bisnisanda.com/webhook/whatsapp</code>).
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-cyan-500/20 text-blue-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  Pastikan endpoint Anda mengembalikan HTTP status <code className="bg-slate-100 dark:bg-black/40 px-2 py-0.5 rounded text-xs font-mono">200 OK</code> untuk setiap request webhook yang masuk.
                </div>
              </div>
            </div>
          </div>

          {/* Webhook Events */}
          <div className="space-y-10">
            {webhookEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-white dark:bg-[#070b16] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-white/10 shadow-xl"
              >
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-white/5">
                  <span className="px-3 py-1 rounded-lg text-xs font-mono font-black bg-purple-600 text-white dark:bg-purple-500/30 dark:text-purple-300">
                    EVENT
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white text-base">
                    {ev.event}
                  </span>
                </div>

                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">
                  {ev.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 font-medium">
                  {ev.description}
                </p>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                      CONTOH JSON PAYLOAD
                    </span>
                    <button
                      onClick={() => copyToClipboard(ev.payload, `ev-${ev.id}`)}
                      className="text-xs text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 font-bold"
                    >
                      {copiedKey === `ev-${ev.id}` ? (
                        <>
                          <CheckOutlined className="text-green-500" /> Tersalin!
                        </>
                      ) : (
                        <>
                          <CopyOutlined /> Salin JSON
                        </>
                      )}
                    </button>
                  </div>
                  <div className="p-4 bg-slate-900 dark:bg-black/60 rounded-2xl border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto shadow-inner">
                    <pre className="leading-relaxed">{ev.payload}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
