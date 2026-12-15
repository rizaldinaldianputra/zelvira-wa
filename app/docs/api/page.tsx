"use client";
import { ClientNavbar } from "@/components/layout/ClientNavbar";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftOutlined,
  CopyOutlined,
  CheckOutlined,
  CodeOutlined,
  ApiOutlined,
  SafetyCertificateOutlined,
  MobileOutlined,
  ThunderboltOutlined,
  NotificationOutlined,
} from "@ant-design/icons";

export default function ApiDocsPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const endpoints = [
    {
      id: "send-message",
      category: "Messages",
      icon: <ApiOutlined className="text-blue-500" />,
      method: "POST",
      path: "/send",
      subPath: "(Engine Port 3001) atau POST /api/v1/message-logs (Core Port 8080)",
      summary: "Kirim Pesan Teks WhatsApp",
      description:
        "Mengirimkan pesan teks ke nomor WhatsApp tujuan dengan validasi format nomor internasional (+62/08) secara otomatis.",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer <YOUR_JWT_OR_API_TOKEN>",
      },
      requestBody: `{
  "sessionId": "zelvira_device_01",
  "number": "6281234567890",
  "message": "Halo! Pesanan #INV-2026 Anda telah kami proses dan segera dikirim."
}`,
      responseBody: `{
  "status": "success",
  "message": "Message sent successfully",
  "data": {
    "messageId": "msg_90ab31e84",
    "recipient": "6281234567890@c.us",
    "status": "SENT",
    "timestamp": "2026-11-22T10:30:00.000Z"
  }
}`,
    },
    {
      id: "init-device",
      category: "Devices",
      icon: <MobileOutlined className="text-cyan-500" />,
      method: "POST",
      path: "/api/v1/devices/init-session",
      subPath: "(Core Port 8080)",
      summary: "Inisialisasi Sesi Device & Dapatkan QR Code",
      description:
        "Membuat atau memuat sesi WhatsApp pada engine microservice dan menghasilkan string QR Code aktif untuk discan.",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer <TOKEN>",
      },
      requestBody: `{
  "sessionId": "zelvira_sales_01",
  "name": "Customer Support Toko Pusat",
  "description": "Perangkat CS utama untuk tim marketing"
}`,
      responseBody: `{
  "status": "success",
  "sessionId": "zelvira_sales_01",
  "qr": "2@qP9...8xK==,120000,QR_STREAM",
  "state": "SCAN_QR_CODE",
  "message": "Silakan scan QR code melalui aplikasi WhatsApp di ponsel Anda"
}`,
    },
    {
      id: "ai-test",
      category: "AI Assistant",
      icon: <ThunderboltOutlined className="text-purple-500" />,
      method: "POST",
      path: "/api/v1/ai/test",
      subPath: "(Core Port 8080 & LiteLLM)",
      summary: "Test Response AI Assistant",
      description:
        "Melakukan inferensi ke multi-model AI (GPT-4o, Claude 3.5 Sonnet, Gemini 1.5, Llama 3) dengan persona dan context prompt bisnis.",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer <TOKEN>",
      },
      requestBody: `{
  "sessionId": "zelvira_sales_01",
  "prompt": "Berapa lama estimasi pengiriman paket ke Surabaya?",
  "model": "gpt-4o-mini",
  "systemPrompt": "Kamu adalah Customer Service ramah dari Toko Berkah. Estimasi pengiriman reguler ke Surabaya adalah 1-2 hari kerja."
}`,
      responseBody: `{
  "status": "success",
  "model": "gpt-4o-mini",
  "reply": "Halo Kak! Untuk pengiriman ke Surabaya estimasinya sekitar 1-2 hari kerja ya. Ada lagi yang bisa kami bantu?",
  "usage": {
    "promptTokens": 48,
    "completionTokens": 32,
    "totalTokens": 80
  }
}`,
    },
    {
      id: "campaigns",
      category: "Broadcast",
      icon: <NotificationOutlined className="text-rose-500" />,
      method: "POST",
      path: "/api/v1/campaigns",
      subPath: "(Core Port 8080)",
      summary: "Kirim Broadcast Campaign Massal",
      description:
        "Mendaftarkan antrean penyiaran massal ke grup kontak dengan interval delay acak (anti-banned protection).",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer <TOKEN>",
      },
      requestBody: `{
  "title": "Promo Gajian Weekend",
  "message": "Halo {name}, dapatkan cashback hingga 50% hanya untuk pembelian hari ini!",
  "groupId": 12,
  "delaySeconds": 6
}`,
      responseBody: `{
  "status": "success",
  "campaignId": 89,
  "totalRecipients": 320,
  "status": "QUEUED",
  "antiBanQueue": "ACTIVE"
}`,
    },
    {
      id: "auth-login",
      category: "Auth",
      icon: <SafetyCertificateOutlined className="text-green-500" />,
      method: "POST",
      path: "/api/auth/login",
      subPath: "(Core Port 8080)",
      summary: "Autentikasi Pengguna & Dapatkan JWT",
      description:
        "Login menggunakan email/username dan password untuk mendapatkan token JWT Bearer.",
      headers: {
        "Content-Type": "application/json",
      },
      requestBody: `{
  "username": "admin@zelvira.id",
  "password": "PasswordRahasia123!"
}`,
      responseBody: `{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI...",
  "user": {
    "id": 1,
    "email": "admin@zelvira.id",
    "role": "ROLE_ADMIN"
  }
}`,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Top Navbar */}
      <ClientNavbar />

      {/* Main Content */}
      <main className="pt-28 pb-24 px-6 max-w-7xl mx-auto">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-cyan-500/10 text-blue-700 dark:text-cyan-400 text-xs font-black uppercase tracking-wider mb-4 border border-blue-200 dark:border-cyan-500/20">
              <CodeOutlined /> REST API SPECIFICATION
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">
              Dokumentasi REST API ZelviraWA
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed">
              Panduan integrasi lengkap untuk mengirim pesan WhatsApp, inisialisasi sesi perangkat, menguji model AI, dan menjalankan siaran kampanye broadcast.
            </p>
          </div>

          {/* Base URL Box */}
          <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 rounded-2xl mb-10 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              BASE SERVER URLS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3 bg-slate-100 dark:bg-black/30 rounded-xl">
                <span className="text-slate-500 dark:text-slate-400 block mb-1 font-bold">
                  Spring Boot Backend Core (Port 8080):
                </span>
                <span className="text-blue-600 dark:text-cyan-400 font-bold">
                  http://localhost:8080/api/v1
                </span>
              </div>
              <div className="p-3 bg-slate-100 dark:bg-black/30 rounded-xl">
                <span className="text-slate-500 dark:text-slate-400 block mb-1 font-bold">
                  Node.js WAJS Engine Microservice (Port 3001):
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  http://localhost:3001
                </span>
              </div>
            </div>
          </div>

          {/* Endpoint List */}
          <div className="space-y-10">
            {endpoints.map((ep) => (
              <div
                key={ep.id}
                className="bg-white dark:bg-[#070b16] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-white/10 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-lg text-xs font-black bg-blue-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-mono">
                      {ep.method}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-base">
                      {ep.path}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">
                    {ep.subPath}
                  </span>
                </div>

                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">
                  {ep.summary}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 font-medium">
                  {ep.description}
                </p>

                {/* Headers */}
                <div className="mb-6">
                  <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider mb-2">
                    HEADERS
                  </h4>
                  <div className="p-3 bg-slate-50 dark:bg-black/30 rounded-xl border border-slate-200 dark:border-white/5 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {Object.entries(ep.headers).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-blue-600 dark:text-cyan-400 font-bold">{k}:</span> {v}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Request & Response */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                        REQUEST PAYLOAD (JSON)
                      </span>
                      <button
                        onClick={() => copyToClipboard(ep.requestBody, `req-${ep.id}`)}
                        className="text-xs text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 font-bold"
                      >
                        {copiedKey === `req-${ep.id}` ? (
                          <>
                            <CheckOutlined className="text-green-500" /> Tersalin!
                          </>
                        ) : (
                          <>
                            <CopyOutlined /> Salin
                          </>
                        )}
                      </button>
                    </div>
                    <div className="p-4 bg-slate-900 dark:bg-black/60 rounded-2xl border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto shadow-inner">
                      <pre className="leading-relaxed">{ep.requestBody}</pre>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                        RESPONSE (200 OK)
                      </span>
                    </div>
                    <div className="p-4 bg-slate-900 dark:bg-black/60 rounded-2xl border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto shadow-inner">
                      <pre className="leading-relaxed">{ep.responseBody}</pre>
                    </div>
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
