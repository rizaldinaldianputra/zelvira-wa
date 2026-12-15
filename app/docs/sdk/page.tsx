"use client";
import { ClientNavbar } from "@/components/layout/ClientNavbar";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftOutlined,
  CopyOutlined,
  CheckOutlined,
  CodeOutlined,
  BuildOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";

export default function SdkDocsPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const nodeClientExample = `// 1. Install Axios
// npm install axios

const axios = require('axios');

class ZelviraClient {
  constructor(baseURL = 'http://localhost:8080/api/v1', token = '') {
    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': \`Bearer \${token}\`
      }
    });
    // Direct WAJS microservice connection (optional for fast direct send)
    this.wajs = axios.create({
      baseURL: 'http://localhost:3001',
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Kirim pesan teks cepat
  async sendMessage(sessionId, number, message) {
    try {
      const response = await this.wajs.post('/send', {
        sessionId,
        number,
        message
      });
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error.response?.data || error.message);
      throw error;
    }
  }

  // Inisialisasi sesi perangkat baru
  async initDevice(sessionId, name) {
    const response = await this.api.post('/devices/init-session', {
      sessionId,
      name
    });
    return response.data;
  }

  // Test balasan asisten AI
  async testAi(sessionId, prompt, model = 'gpt-4o-mini') {
    const response = await this.api.post('/ai/test', {
      sessionId,
      prompt,
      model
    });
    return response.data;
  }

  // Buat kampanye siaran massal (Broadcast)
  async createCampaign(title, message, groupId, delaySeconds = 5) {
    const response = await this.api.post('/campaigns', {
      title,
      message,
      groupId,
      delaySeconds
    });
    return response.data;
  }
}

module.exports = ZelviraClient;`;

  const usageExample = `const ZelviraClient = require('./zelviraClient');

async function main() {
  const client = new ZelviraClient('http://localhost:8080/api/v1', 'YOUR_API_TOKEN');

  // 1. Kirim notifikasi WhatsApp ke customer
  const result = await client.sendMessage(
    'zelvira_sales_01',
    '6281234567890',
    'Halo Kak! Pesanan Anda telah dikirim via JNE dengan resi #8892183921.'
  );

  console.log('Hasil pengiriman:', result);
}

main();`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Top Navbar */}
      <ClientNavbar />

      <main className="pt-28 pb-24 px-6 max-w-7xl mx-auto">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-cyan-500/10 text-blue-700 dark:text-cyan-400 text-xs font-black uppercase tracking-wider mb-4 border border-blue-200 dark:border-cyan-500/20">
              <BuildOutlined /> CLIENT INTEGRATION SDK
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">
              Dokumentasi Node.js SDK & Client
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed">
              Integrasikan backend aplikasi Node.js, Express, atau Next.js Anda ke ZelviraWA Gateway dengan pustaka wrapper API yang siap pakai.
            </p>
          </div>

          {/* Wrapper Implementation */}
          <div className="bg-white dark:bg-[#070b16] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-white/10 shadow-xl mb-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Implementasi Client Wrapper (zelviraClient.js)
              </h3>
              <button
                onClick={() => copyToClipboard(nodeClientExample, "sdk-code")}
                className="text-xs text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 font-bold"
              >
                {copiedKey === "sdk-code" ? (
                  <>
                    <CheckOutlined className="text-green-500" /> Tersalin!
                  </>
                ) : (
                  <>
                    <CopyOutlined /> Salin Kode
                  </>
                )}
              </button>
            </div>
            <div className="p-4 bg-slate-900 dark:bg-black/60 rounded-2xl border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto shadow-inner">
              <pre className="leading-relaxed">{nodeClientExample}</pre>
            </div>
          </div>

          {/* Usage Example */}
          <div className="bg-white dark:bg-[#070b16] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-white/10 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Contoh Penggunaan (app.js)
              </h3>
              <button
                onClick={() => copyToClipboard(usageExample, "usage-code")}
                className="text-xs text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 font-bold"
              >
                {copiedKey === "usage-code" ? (
                  <>
                    <CheckOutlined className="text-green-500" /> Tersalin!
                  </>
                ) : (
                  <>
                    <CopyOutlined /> Salin Kode
                  </>
                )}
              </button>
            </div>
            <div className="p-4 bg-slate-900 dark:bg-black/60 rounded-2xl border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto shadow-inner">
              <pre className="leading-relaxed">{usageExample}</pre>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
