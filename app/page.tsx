"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Button, Input, Divider } from "antd";
import {
  CheckCircleFilled,
  RocketOutlined,
  ApiOutlined,
  RobotOutlined,
  ArrowRightOutlined,
  CodeOutlined,
  ShopOutlined,
  ThunderboltOutlined,
  NodeIndexOutlined,
  WhatsAppOutlined,
  LaptopOutlined,
  CloudServerOutlined,
  SafetyCertificateOutlined,
  BarChartOutlined,
  GithubOutlined,
  TwitterOutlined,
  LinkedinOutlined,
  MailOutlined,
  MobileOutlined,
  MessageOutlined,
  TeamOutlined,
  ScheduleOutlined,
  HistoryOutlined,
  CopyOutlined,
  CheckOutlined,
  DatabaseOutlined,
  DashboardOutlined,
  NotificationOutlined,
  SettingOutlined,
  MenuOutlined,
  CloseOutlined,
  BookOutlined,
  ApartmentOutlined,
} from "@ant-design/icons";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { useTheme } from "next-themes";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { useUmkmStore } from "../store/umkm.store";
import { useAuthStore } from "../store/auth.store";
import { useRouter } from "next/navigation";
import { ClientNavbar } from "../components/layout/ClientNavbar";
import { ClientFooter } from "../components/layout/ClientFooter";

// Particle network removed for a cleaner look;

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  // UMKM showcase dynamic state
  const umkmStore = useUmkmStore();

  // Parallax setup
  const { scrollY } = useScroll();
  const yBg = useTransform(scrollY, [0, 1500], [0, 300]);
  const yHero = useTransform(scrollY, [0, 1000], [0, 120]);
  const opacityHero = useTransform(scrollY, [0, 600], [1, 0]);

  const { token } = useAuthStore();
  const router = useRouter();

  const [activeApiDoc, setActiveApiDoc] = useState<
    "send" | "device" | "ai" | "campaign" | "webhook"
  >("send");
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [activeAdminCategory, setActiveAdminCategory] = useState<
    "all" | "chat" | "automation" | "broadcast" | "business"
  >("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (token) {
      router.push("/dashboard");
    }
  }, [token, router]);

  if (!mounted) return null;

  // Use a slight fallback if theme is undefined initially
  const isDark =
    theme === "dark" ||
    (!theme &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const handleCopyCode = (text: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedEndpoint(key);
      setTimeout(() => setCopiedEndpoint(null), 2000);
    }
  };

  const adminFeatures = [
    {
      id: "devices",
      category: "chat",
      icon: <MobileOutlined />,
      title: "Multi-Device WhatsApp Manager",
      badge: "Sesi QR Real-Time",
      desc: "Koneksikan banyak nomor WhatsApp sekaligus menggunakan Puppeteer & Baileys engine. Dilengkapi visual QR code auto-refresh, sinkronisasi background, dan auto-reconnect.",
      highlights: [
        "Multi-session terisolasi per akun",
        "Deteksi status real-time (Connected, QR, Disconnected)",
        "Sync otomatis sesi dengan microservice engine",
      ],
      route: "/devices",
      color: "from-emerald-500 to-green-500",
      tagColor:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    },
    {
      id: "contacts",
      category: "chat",
      icon: <MessageOutlined />,
      title: "Interactive Live Chat & Kontak",
      badge: "Dua Arah (2-Way)",
      desc: "Balas dan pantau pesan WhatsApp masuk langsung dari peramban web tanpa memegang ponsel. Dilengkapi unread counter badge, filter nomor, dan pencarian instan.",
      highlights: [
        "Obrolan interaktif dua arah langsung via web",
        "Badge notifikasi pesan belum dibaca",
        "Penyimpanan kontak dan riwayat chat terpusat",
      ],
      route: "/contacts",
      color: "from-green-500 to-teal-500",
      tagColor:
        "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
    },
    {
      id: "groups",
      category: "chat",
      icon: <TeamOutlined />,
      title: "Grup Kontak & Segmentasi",
      badge: "Audience Targeting",
      desc: "Kelompokkan kontak pelanggan ke dalam grup spesifik seperti Pelanggan Loyal, Leads Baru, Reseller, atau Vendor untuk efektivitas promosi dan broadcast tertarget.",
      highlights: [
        "Manajemen kategori grup tanpa batas",
        "Penyortiran nomor berdasarkan status pelanggan",
        "Integrasi satu klik ke kampanye broadcast",
      ],
      route: "/groups",
      color: "from-teal-500 to-emerald-500",
      tagColor:
        "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
    },
    {
      id: "autoresponder",
      category: "automation",
      icon: <RobotOutlined />,
      title: "Rule-Based Auto-Responder",
      badge: "Otomasi Instan 24/7",
      desc: "Balas pesan pelanggan secara otomatis berdasarkan pemicu kata kunci (Exact Match, Contains, Starts With) dengan pesan teks interaktif maupun file media penawaran.",
      highlights: [
        "Fleksibilitas keyword matching (Penuh / Sebagian)",
        "Dukungan file media gambar & dokumen PDF",
        "Operasional tanpa henti saat tim CS offline",
      ],
      route: "/autoresponder",
      color: "from-teal-500 to-purple-500",
      tagColor:
        "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
    },
    {
      id: "ai-assistant",
      category: "automation",
      icon: <ThunderboltOutlined />,
      title: "AI Assistant Multi-Model",
      badge: "LiteLLM & OpenRouter",
      desc: "Sambungkan WhatsApp bisnis dengan otak kecerdasan buatan mutakhir (GPT-4o, Claude 3.5 Sonnet, Gemini 1.5, Llama 3). Dilengkapi kustomisasi system prompt dan live playground.",
      highlights: [
        "Pilihan multi-model AI (OpenAI, Anthropic, Google)",
        "Prompt bisnis & persona customer service kustom",
        "Playground simulasi chat AI langsung di browser",
      ],
      route: "/ai-assistant",
      color: "from-purple-500 to-pink-500",
      tagColor:
        "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300",
    },
    {
      id: "campaigns",
      category: "broadcast",
      icon: <NotificationOutlined />,
      title: "Broadcast Campaigns Anti-Banned",
      badge: "Smart Queue Engine",
      desc: "Kirim pesan siaran massal ke ratusan atau ribuan nomor sekaligus dengan jeda interval acak pintar (random delay) untuk menjaga nomor Anda aman dari risiko blokir WhatsApp.",
      highlights: [
        "Algoritma antrean pesan dengan proteksi anti-spam",
        "Variabel personalisasi pesan ({name}, dll.)",
        "Indikator persentase pengiriman live",
      ],
      route: "/campaigns",
      color: "from-rose-500 to-orange-500",
      tagColor:
        "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    },
    {
      id: "schedule",
      category: "automation",
      icon: <ScheduleOutlined />,
      title: "Pesan Terjadwal & Reminder",
      badge: "Automated Scheduler",
      desc: "Atur jadwal pengiriman pesan di masa depan pada tanggal dan jam tertentu secara otomatis. Sangat ideal untuk pengingat tagihan, reservasi janji temu, dan ucapan perayaan bisnis.",
      highlights: [
        "Penjadwalan presisi tanggal & jam",
        "Pilihan pengulangan berkala otomatis",
        "Eksekusi di latar belakang tanpa aplikasi terbuka",
      ],
      route: "/schedule",
      color: "from-amber-500 to-yellow-500",
      tagColor:
        "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
    },
    {
      id: "logs",
      category: "broadcast",
      icon: <HistoryOutlined />,
      title: "Delivery Logs & Audit Real-Time",
      badge: "Transparansi Penuh",
      desc: "Lacak status setiap pesan secara detail dan transparan: Sent, Delivered, Read, hingga Failed. Dilengkapi audit log error, status webhook, dan filter tanggal.",
      highlights: [
        "Audit trail pengiriman pesan lengkap",
        "Status tanda centang WhatsApp (Sent/Read/Failed)",
        "Laporan pengiriman untuk evaluasi kampanye",
      ],
      route: "/logs",
      color: "from-emerald-500 to-green-500",
      tagColor:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    },
    {
      id: "products",
      category: "business",
      icon: <ShopOutlined />,
      title: "Master Data Produk & Live Storefront",
      badge: "Katalog UMKM",
      desc: "Kelola katalog produk bisnis Anda lengkap dengan foto, harga, dan diskon. Cukup aktifkan saklar showcase untuk menampilkan etalase interaktif secara live di halaman depan.",
      highlights: [
        "Manajemen katalog barang & harga promo",
        "Direct checkout WhatsApp bagi pengunjung",
        "Sinkronisasi etalase live di homepage",
      ],
      route: "/master-data/products",
      color: "from-emerald-600 to-violet-600",
      tagColor:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    },
    {
      id: "settings",
      category: "business",
      icon: <SafetyCertificateOutlined />,
      title: "Tier Quota & API Token Settings",
      badge: "Enterprise Security",
      desc: "Kontrol kuota pesan bulanan, batas jumlah perangkat aktif per akun, serta pengelolaan API Bearer Token dan Webhook URL kustom untuk integrasi ke sistem bisnis Anda.",
      highlights: [
        "Pembatasan kuota pesan & perangkat aktif",
        "Generate token otentikasi API Bearer",
        "Konfigurasi URL callback Webhook instan",
      ],
      route: "/settings",
      color:
        "from-slate-700 to-slate-900 dark:from-slate-600 dark:to-green-800",
      tagColor:
        "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
    },
  ];

  const apiDocsData = {
    send: {
      title: "Kirim Pesan Teks & Notifikasi",
      method: "POST",
      endpoint: "/send",
      subPath: "/api/v1/message-logs",
      desc: "Kirim pesan WhatsApp instan via Node.js WAJS microservice atau tercatat otomatis di Spring Boot audit logs.",
      request: `{
  "sessionId": "zelvira_device_01",
  "number": "6281234567890",
  "message": "Halo Budi! Pesanan #INV-2026 Anda telah dikonfirmasi dan siap dikirimkan hari ini. Terima kasih!"
}`,
      response: `{
  "status": "success",
  "message": "Message sent successfully",
  "data": {
    "messageId": "msg_9f81a7b203c4",
    "recipient": "6281234567890@c.us",
    "status": "SENT",
    "timestamp": "2026-11-22T10:15:30Z"
  }
}`,
    },
    device: {
      title: "Inisialisasi Sesi & QR Code",
      method: "POST",
      endpoint: "/api/v1/devices/init-session",
      subPath: "/sessions/init",
      desc: "Inisialisasi sesi WhatsApp baru untuk perangkat Anda dan dapatkan string QR Code untuk dipindai via ponsel.",
      request: `{
  "sessionId": "zelvira_sales_01",
  "name": "Customer Service Store Pusat"
}`,
      response: `{
  "status": "success",
  "sessionId": "zelvira_sales_01",
  "qr": "2@qP9AbC123...8xK==,120000,QR_STREAM",
  "state": "SCAN_QR_CODE",
  "message": "Silakan scan QR code melalui aplikasi WhatsApp di ponsel Anda"
}`,
    },
    ai: {
      title: "AI Assistant Auto-Reply Engine",
      method: "POST",
      endpoint: "/api/v1/ai/test",
      subPath: "LiteLLM / OpenRouter",
      desc: "Uji coba respon AI cerdas dengan model mutakhir (GPT-4o, Claude 3.5, Gemini 1.5, Llama 3) dan system prompt kustom.",
      request: `{
  "sessionId": "zelvira_sales_01",
  "prompt": "Halo, apakah toko buka hari Minggu dan melayani kurir instan?",
  "model": "gpt-4o-mini",
  "systemPrompt": "Kamu adalah CS ramah dari Toko Berkah. Toko buka Senin-Minggu pukul 08:00-21:00 WIB dan melayani GoSend."
}`,
      response: `{
  "status": "success",
  "model": "gpt-4o-mini",
  "reply": "Halo Kak! Toko kami buka setiap hari termasuk hari Minggu (08:00 - 21:00 WIB) dan melayani pengiriman kurir instan via GoSend. Mau order sekarang Kak?",
  "usage": {
    "promptTokens": 52,
    "completionTokens": 38,
    "totalTokens": 90
  }
}`,
    },
    campaign: {
      title: "Buat Kampanye Broadcast Massal",
      method: "POST",
      endpoint: "/api/v1/campaigns",
      subPath: "Anti-Ban Queue Dispatcher",
      desc: "Kirim pesan siaran massal ke grup kontak dengan interval delay acak terdistribusi agar terhindar dari pemblokiran.",
      request: `{
  "title": "Flash Sale Gajian Promo",
  "message": "Halo {name}, nikmati promo diskon spesial 30% menggunakan kode GAJIANHEMAT sebelum akhir bulan!",
  "groupId": 5,
  "delaySeconds": 6
}`,
      response: `{
  "status": "success",
  "campaignId": 42,
  "title": "Flash Sale Gajian Promo",
  "totalRecipients": 150,
  "status": "RUNNING",
  "antiBanQueue": "ENABLED"
}`,
    },
    webhook: {
      title: "Webhook Inbound & Status Callback",
      method: "POST",
      endpoint: "/api/v1/webhook/wa-incoming",
      subPath: "/api/v1/webhook/wa-log",
      desc: "Microservice WAJS mengirimkan pesan masuk dan update status pengiriman (Sent/Delivered/Read) langsung ke backend.",
      request: `{
  "event": "message_create",
  "sessionId": "zelvira_sales_01",
  "from": "6289876543210@c.us",
  "senderName": "Ahmad Dani",
  "body": "Saya berminat untuk pemesanan paket 10 pcs, apakah ada diskon khusus?",
  "hasMedia": false,
  "timestamp": 1732271800
}`,
      response: `{
  "status": "success",
  "processed": true,
  "autoResponderTriggered": false,
  "aiHandled": true
}`,
    },
  };

  const pricingTiers = [
    {
      name: "Starter UMKM",
      price: "Rp 99.000",
      period: "/bulan",
      description:
        "Cocok untuk pelaku bisnis kecil yang baru memulai otomatisasi penjualan.",
      features: [
        "1 Device WhatsApp",
        "2.500 Pesan / bulan",
        "Manajemen Kontak Dasar",
        "WhatsApp Broadcast Hub",
        "Customer Support Chat",
      ],
      buttonText: "Mulai Sekarang",
      isPopular: false,
      glow: "shadow-[0_0_20px_rgba(16,185,129,0.15)]",
    },
    {
      name: "Business Pro",
      price: "Rp 299.000",
      period: "/bulan",
      description:
        "Paling populer untuk bisnis retail, agen, dan UMKM berkembang.",
      features: [
        "3 Device WhatsApp",
        "25.000 Pesan / bulan",
        "Schedule & Pengingat Tagihan",
        "API Integrasi Toko Online",
        "Webhooks Status Pengiriman",
        "Priority Response 24/7",
      ],
      buttonText: "Coba Gratis 7 Hari",
      isPopular: true,
      glow: "shadow-[0_0_35px_rgba(34,197,94,0.3)]",
    },
    {
      name: "Enterprise Hub",
      price: "Kustom",
      period: "",
      description:
        "Infrastruktur khusus untuk korporasi dan platform SaaS multi-tenant.",
      features: [
        "Device WA Unlimited",
        "Pesan Tanpa Batas",
        "Dedicated Server Node",
        "Multi-agent Inbox Team",
        "Custom White-label Portal",
        "SLA Uptime 99.9% Garantis",
      ],
      buttonText: "Hubungi Sales",
      isPopular: false,
      glow: "shadow-[0_0_20px_rgba(139,92,246,0.15)]",
    },
  ];

  // Helper to resolve partner theme gradients
  const getPartnerGradient = (color: string) => {
    switch (color) {
      case "cyan":
        return "from-green-500/20 via-emerald-500/5 to-transparent border-green-500/40 text-green-500 dark:text-green-400";
      case "emerald":
        return "from-emerald-500/20 via-teal-500/5 to-transparent border-emerald-500/40 text-emerald-500 dark:text-emerald-400";
      case "purple":
        return "from-purple-500/20 via-teal-500/5 to-transparent border-purple-500/40 text-purple-500 dark:text-purple-400";
      case "blue":
      default:
        return "from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/40 text-emerald-500 dark:text-emerald-400";
    }
  };

  const getPartnerBtnClass = (color: string) => {
    switch (color) {
      case "cyan":
        return "bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.5)]";
      case "emerald":
        return "bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]";
      case "purple":
        return "bg-gradient-to-r from-purple-500 to-teal-500 hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]";
      case "blue":
      default:
        return "bg-gradient-to-r from-emerald-500 to-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]";
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#030712] text-slate-900 dark:text-slate-200 font-sans overflow-x-hidden transition-colors duration-500 selection:bg-emerald-500/30">
      {/* --- GLOW MESH BACKGROUND DECORATIONS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-500">
        {/* Large Glowing Color Orbs - Active ONLY in dark mode to keep light mode perfectly white */}
        <motion.div
          style={{ y: yBg }}
          className={`absolute top-[-15%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[150px] transition-opacity duration-500 ${isDark ? "bg-emerald-600/15 opacity-100" : "opacity-0"}`}
        />
        <motion.div
          style={{ y: yBg }}
          className={`absolute top-[20%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[130px] transition-opacity duration-500 ${isDark ? "bg-green-500/10 opacity-100" : "opacity-0"}`}
        />
        <motion.div
          style={{ y: yBg }}
          className={`absolute bottom-[10%] left-[20%] w-[550px] h-[550px] rounded-full blur-[150px] transition-opacity duration-500 ${isDark ? "bg-teal-600/10 opacity-100" : "opacity-0"}`}
        />
      </div>

      {/* --- FLOATING TECH NAVIGATION BAR --- */}
      <ClientNavbar />

      <main className="relative z-10 pt-24">
        {/* --- HERO SECTION (WEB3 & CRYTPO CONCEPT) --- */}
        <section className="max-w-7xl mx-auto px-6 pt-20 pb-32 text-center relative">
          <motion.div
            style={{ y: yHero, opacity: opacityHero }}
            className="flex flex-col items-center relative z-10"
          >
            {/* Pulsating badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold tracking-wider uppercase mb-8 backdrop-blur-md shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 dark:bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600 dark:bg-emerald-500"></span>
              </span>
              Decentralized Queue Engine v2.0 Live
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-8xl font-black tracking-tight leading-[1.08] mb-8 text-slate-900 dark:text-white">
              The Ultimate <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-green-500 to-teal-600 dark:from-emerald-400 dark:via-green-400 dark:to-teal-400 drop-shadow-[0_2px_15px_rgba(16,185,129,0.2)] dark:drop-shadow-[0_2px_15px_rgba(16,185,129,0.15)]">
                WhatsApp API Gateway
              </span>
            </h1>

            <p className="text-lg md:text-2xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto mb-12 leading-relaxed font-medium">
              Infrastruktur broadcast & notifikasi terkuat untuk Pebisnis,
              Enterprise, dan Developer. Skala jutaan pesan dengan latensi
              milidetik.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-5 mb-20">
              <Link href="/login">
                <button className="group relative px-8 py-4 bg-emerald-600 dark:bg-emerald-500 text-white font-bold text-lg rounded-2xl overflow-hidden transition-all duration-300 hover:scale-105 shadow-[0_10px_30px_rgba(16,185,129,0.25)] dark:hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-600 to-green-500 dark:from-emerald-400 dark:to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative flex items-center gap-2">
                    Akses Dashboard Admin{" "}
                    <ArrowRightOutlined className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </Link>
              <a href="#how-it-works">
                <button className="px-8 py-4 bg-white/90 dark:bg-white/5 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 font-bold text-lg rounded-2xl hover:bg-slate-50 dark:hover:bg-white/10 transition-all backdrop-blur-md flex items-center gap-2 shadow-sm hover:shadow-md">
                  <CodeOutlined /> Baca Dokumentasi
                </button>
              </a>
            </div>
          </motion.div>

          {/* --- ANIMATED WHATSAPP CHAT SHOWCASE --- */}
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative mx-auto max-w-sm md:max-w-md z-20 mt-10"
          >
            {/* Glow backdrop */}
            <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-r from-green-400 to-emerald-600 dark:from-emerald-500 dark:to-teal-600 opacity-20 blur-2xl z-0" />

            {/* Phone Frame */}
            <div className="relative rounded-[2.5rem] border-[8px] border-slate-800 dark:border-slate-800 bg-[#efeae2] dark:bg-[#0b141a] shadow-2xl overflow-hidden h-[500px] flex flex-col">
              {/* WA Header */}
              <div className="bg-[#008069] dark:bg-[#202c33] text-white px-4 py-3 flex items-center gap-3 shadow-md z-10">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg border border-white/30">
                  <ShopOutlined />
                </div>
                <div>
                  <div className="font-bold text-sm">Zelvira Store Bot</div>
                  <div className="text-[10px] text-white/80 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>{" "}
                    Online (Auto-Reply Active)
                  </div>
                </div>
              </div>

              {/* Chat Body */}
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 relative bg-[url('https://i.pinimg.com/736x/8c/98/99/8c98994518b575bfd8c949e91d20548b.jpg')] bg-cover bg-center bg-blend-overlay dark:bg-blend-multiply opacity-90 custom-scrollbar">
                {/* Chat Bubbles Sequence */}
                <motion.div
                  initial={{ opacity: 0, x: -20, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ delay: 1 }}
                  className="bg-white dark:bg-[#202c33] text-slate-800 dark:text-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm max-w-[85%] self-start text-sm"
                >
                  Halo! Pesanan <b>#INV-992</b> Anda telah kami terima dan
                  sedang diproses. 📦
                  <div className="text-[9px] text-slate-400 text-right mt-1">
                    10:00
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ delay: 2.5 }}
                  className="bg-[#d9fdd3] dark:bg-[#005c4b] text-slate-800 dark:text-slate-200 p-3 rounded-2xl rounded-tr-none shadow-sm max-w-[80%] self-end text-sm"
                >
                  Terima kasih, ditunggu resinya ya min 🙏
                  <div className="text-[9px] text-green-700 dark:text-green-300 text-right mt-1 flex justify-end gap-1 items-center">
                    10:02{" "}
                    <span className="text-emerald-500 font-bold text-xs">
                      ✓✓
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ delay: 4 }}
                  className="bg-white dark:bg-[#202c33] text-slate-800 dark:text-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm max-w-[85%] self-start text-sm"
                >
                  Tentu! Berikut nomor resi Anda: <b>JNT-88910293</b>. Anda bisa
                  melacaknya langsung melalui tautan berikut:{" "}
                  <span className="text-emerald-500 underline cursor-pointer">
                    Lacak Paket
                  </span>
                  <div className="text-[9px] text-slate-400 text-right mt-1">
                    10:03
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 5.5 }}
                  className="bg-white/80 dark:bg-black/50 backdrop-blur-sm text-slate-500 dark:text-slate-400 text-xs py-1.5 px-4 rounded-full self-center my-2 shadow-sm font-mono border border-slate-200 dark:border-white/10"
                >
                  Zelvira Webhook Triggered
                </motion.div>
              </div>

              {/* Chat Input Mock */}
              <div className="bg-[#f0f2f5] dark:bg-[#202c33] p-3 flex items-center gap-2">
                <div className="flex-1 bg-white dark:bg-[#2a3942] rounded-full h-10 px-4 flex items-center text-slate-400 text-sm">
                  Ketik pesan...
                </div>
                <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center text-white shadow-md">
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="currentColor"
                  >
                    <path d="M1.101 21.757L23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z"></path>
                  </svg>
                </div>
              </div>
            </div>

            {/* Floating Tech Badges */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 6 }}
              className="absolute -left-10 md:-left-24 top-20 bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                <CheckCircleFilled />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-800 dark:text-white">
                  Delivered
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  200ms latency
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 6.5 }}
              className="absolute -right-10 md:-right-24 bottom-32 bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <RobotOutlined />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-800 dark:text-white">
                  Auto Reply
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Active Node
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* --- HOW IT WORKS (CARA KERJA) ANIMATED DIAGRAM --- */}
        <section
          id="how-it-works"
          className="py-24 relative bg-slate-50/50 dark:bg-transparent border-y border-slate-200 dark:border-white/5 overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
                Arsitektur Pengiriman Pesan
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto font-medium">
                Visualisasi aliran data real-time bagaimana Zelvira Engine
                memproses ribuan pesan ke WhatsApp secara asinkron.
              </p>
            </motion.div>

            {/* HIGH-TECH ANIMATED DIAGRAM */}
            <div className="relative w-full mx-auto p-8 md:p-12 rounded-[3rem] bg-white dark:bg-[#0b0f19]/80 border border-slate-200 dark:border-white/10 shadow-2xl dark:shadow-none backdrop-blur-xl">
              {/* Animated Glowing Connection Line (Desktop Only) */}
              <div className="hidden md:block absolute top-[110px] left-[12%] right-[12%] h-[2px] bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden z-0">
                <motion.div
                  animate={{ left: ["-10%", "110%"] }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute top-0 h-full w-32 bg-gradient-to-r from-transparent via-green-400 to-transparent shadow-[0_0_15px_#22c55e] z-0"
                />
              </div>

              <div className="flex flex-col md:flex-row justify-between items-start relative z-10 gap-12 md:gap-0">
                {/* Node 1: Trigger */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className="flex flex-col items-center w-full md:w-1/4 group cursor-default"
                >
                  <div className="w-20 h-20 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 group-hover:border-emerald-500 flex items-center justify-center text-4xl text-slate-600 dark:text-slate-400 group-hover:text-emerald-500 transition-all duration-300 relative">
                    <LaptopOutlined className="relative z-10" />
                    <div className="absolute -inset-2 bg-emerald-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <div className="mt-6 text-center">
                    <div className="inline-block px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-500 mb-2 font-mono">
                      1. REQUEST
                    </div>
                    <h3 className="font-black text-slate-900 dark:text-white text-lg">
                      Kirim Payload
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
                      Hit API Zelvira atau gunakan Dashboard Admin untuk
                      mengirim pesan.
                    </p>
                  </div>
                </motion.div>

                {/* Node 2: Core Engine */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-col items-center w-full md:w-1/4 group cursor-default"
                >
                  <div className="w-24 h-24 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-green-400 dark:border-green-500 flex items-center justify-center text-5xl text-green-500 dark:text-green-400 shadow-[0_0_40px_rgba(16,185,129,0.2)] dark:shadow-[0_0_40px_rgba(34,197,94,0.4)] relative">
                    <CloudServerOutlined className="relative z-10" />
                    <div className="absolute -inset-3 bg-green-500/20 rounded-[2.5rem] blur-xl opacity-100 animate-pulse"></div>
                    {/* Floating sub-nodes */}
                    <div className="absolute -top-3 -right-3 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] text-white font-bold animate-bounce">
                      Q
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <div className="inline-block px-3 py-1 rounded-full bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-xs font-bold text-green-600 dark:text-green-400 mb-2 font-mono">
                      2. ZELIXA HUB
                    </div>
                    <h3 className="font-black text-slate-900 dark:text-white text-lg">
                      Smart Queuing
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
                      Engine menampung jutaan antrean dan mendistribusikan
                      secara asinkron dengan jeda aman.
                    </p>
                  </div>
                </motion.div>

                {/* Node 3: Device */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-col items-center w-full md:w-1/4 group cursor-default"
                >
                  <div className="w-20 h-20 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 group-hover:border-purple-500 flex items-center justify-center text-4xl text-slate-600 dark:text-slate-400 group-hover:text-purple-500 transition-all duration-300 relative">
                    <NodeIndexOutlined className="relative z-10" />
                    <div className="absolute -inset-2 bg-purple-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <div className="mt-6 text-center">
                    <div className="inline-block px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-500 mb-2 font-mono">
                      3. DISPATCH
                    </div>
                    <h3 className="font-black text-slate-900 dark:text-white text-lg">
                      WhatsApp Node
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
                      Device WA Anda yang tersambung mengeksekusi pengiriman E2E
                      Encrypted.
                    </p>
                  </div>
                </motion.div>

                {/* Node 4: Target */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.7 }}
                  className="flex flex-col items-center w-full md:w-1/4 group cursor-default"
                >
                  <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 group-hover:border-green-500 flex items-center justify-center text-4xl text-slate-600 dark:text-slate-400 group-hover:text-green-500 transition-all duration-300 relative">
                    <WhatsAppOutlined className="relative z-10" />
                    <div className="absolute -inset-2 bg-green-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <div className="mt-6 text-center">
                    <div className="inline-block px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-500 mb-2 font-mono">
                      4. CALLBACK
                    </div>
                    <h3 className="font-black text-slate-900 dark:text-white text-lg">
                      Delivered
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
                      Pesan diterima. Webhook menembakkan status (Sent/Read)
                      kembali ke server Anda.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* --- DOKUMENTASI PROJECT SEKARANG SECTION --- */}
        <section
          id="docs"
          className="py-28 relative bg-slate-50/70 dark:bg-[#040814] border-t border-slate-200/80 dark:border-white/5 overflow-hidden"
        >
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-emerald-500/5 dark:bg-green-500/5 blur-[140px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            {/* Section Header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="text-center mb-16"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 dark:bg-green-500/10 text-emerald-700 dark:text-green-400 text-xs font-black uppercase tracking-wider mb-5 border border-emerald-200 dark:border-green-500/20 shadow-sm">
                <CodeOutlined /> Dokumentasi Project & REST API
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
                Dokumentasi Project Sekarang
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg max-w-3xl mx-auto font-medium leading-relaxed">
                Panduan arsitektur modern dan referensi REST API ZelviraWA
                Gateway. Menghubungkan engine microservice Node.js WhatsApp,
                backend Spring Boot 3 core, AI Assistant, dan web console.
              </p>
            </motion.div>

            {/* Arsitektur Multi-Service Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {[
                {
                  icon: <CloudServerOutlined className="text-2xl" />,
                  title: "Spring Boot 3 Core",
                  port: "Port 8080",
                  tag: "Java 21 REST API",
                  desc: "API gateway sentral, Spring Security JWT, scheduler queue, audit trail logs, dan PostgreSQL database.",
                  color:
                    "border-emerald-500/30 text-emerald-600 dark:text-green-400",
                },
                {
                  icon: <WhatsAppOutlined className="text-2xl" />,
                  title: "WAJS Engine Node",
                  port: "Port 3001",
                  tag: "Microservice Baileys",
                  desc: "Penanganan sesi multi-device, streaming QR code via Socket.IO, dan socket pengiriman pesan aman.",
                  color:
                    "border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
                },
                {
                  icon: <ThunderboltOutlined className="text-2xl" />,
                  title: "AI Brain Proxy",
                  port: "LiteLLM / OpenRouter",
                  tag: "Multi-Model LLM",
                  desc: "Integrasi cerdas GPT-4o, Claude 3.5 Sonnet, Gemini 1.5, dan Llama 3 untuk customer service otomatis.",
                  color:
                    "border-purple-500/30 text-purple-600 dark:text-purple-400",
                },
                {
                  icon: <LaptopOutlined className="text-2xl" />,
                  title: "Next.js 15 Console",
                  port: "Port 3000",
                  tag: "Modern Dashboard",
                  desc: "Dashboard interaktif dengan Ant Design, live chat dua arah, manajemen grup kontak, dan dark mode.",
                  color:
                    "border-green-500/30 text-green-600 dark:text-green-300",
                },
              ].map((stack, idx) => (
                <div
                  key={idx}
                  className={`p-6 rounded-2xl bg-white dark:bg-white/5 border ${stack.color} shadow-lg shadow-slate-200/50 dark:shadow-none backdrop-blur-sm transition-all duration-300 hover:-translate-y-1`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center">
                      {stack.icon}
                    </div>
                    <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                      {stack.port}
                    </span>
                  </div>
                  <h3 className="font-black text-slate-900 dark:text-white text-base mb-1">
                    {stack.title}
                  </h3>
                  <div className="text-xs font-bold text-emerald-600 dark:text-green-400 mb-2">
                    {stack.tag}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                    {stack.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Interactive API Explorer */}
            <div className="bg-white dark:bg-[#070b16] border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl mb-12">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6 mb-6">
                <div>
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Interactive REST API Explorer</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-green-100 text-green-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                      Live Spec
                    </span>
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium mt-1">
                    Uji spesifikasi payload request dan response riil dari
                    backend ZelviraWA Gateway.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href="/docs/api">
                    <Button className="rounded-xl font-bold text-xs">
                      Buka REST API Docs →
                    </Button>
                  </Link>
                  <Link href="/docs/webhook">
                    <Button className="rounded-xl font-bold text-xs">
                      Webhook Docs →
                    </Button>
                  </Link>
                  <Link href="/docs/sdk">
                    <Button className="rounded-xl font-bold text-xs">
                      Node.js SDK →
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Endpoint Tabs */}
              <div className="flex flex-wrap gap-2 mb-6">
                {[
                  { key: "send", label: "Kirim Pesan (/send)" },
                  { key: "device", label: "Init Device & QR" },
                  { key: "ai", label: "AI Auto-Reply (/ai/test)" },
                  { key: "campaign", label: "Broadcast Campaign" },
                  { key: "webhook", label: "Webhook Callback" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveApiDoc(tab.key as any)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      activeApiDoc === tab.key
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20 dark:bg-emerald-500 dark:text-slate-950 font-black"
                        : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Active Tab Details */}
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-100/70 dark:bg-black/30 p-4 rounded-2xl border border-slate-200/80 dark:border-white/5">
                  <div className="flex items-center gap-3 font-mono text-sm">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950">
                      {apiDocsData[activeApiDoc].method}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {apiDocsData[activeApiDoc].endpoint}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                      • {apiDocsData[activeApiDoc].subPath}
                    </span>
                  </div>

                  <button
                    onClick={() =>
                      handleCopyCode(
                        apiDocsData[activeApiDoc].request,
                        `req-${activeApiDoc}`,
                      )
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 transition-all"
                  >
                    {copiedEndpoint === `req-${activeApiDoc}` ? (
                      <>
                        <CheckOutlined className="text-green-500" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <CopyOutlined />
                        <span>Salin JSON</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                  {apiDocsData[activeApiDoc].desc}
                </p>

                {/* Code Grid: Request & Response */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Request Box */}
                  <div>
                    <div className="flex items-center justify-between mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                      <span>HTTP REQUEST BODY (JSON)</span>
                      <span>Headers: Bearer Token</span>
                    </div>
                    <div className="bg-slate-900 dark:bg-[#03060f] border border-slate-800 rounded-2xl p-5 overflow-x-auto text-xs font-mono text-green-300 shadow-inner">
                      <pre className="leading-relaxed">
                        {apiDocsData[activeApiDoc].request}
                      </pre>
                    </div>
                  </div>

                  {/* Response Box */}
                  <div>
                    <div className="flex items-center justify-between mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                      <span>HTTP RESPONSE (200 OK)</span>
                      <span>Content-Type: application/json</span>
                    </div>
                    <div className="bg-slate-900 dark:bg-[#03060f] border border-slate-800 rounded-2xl p-5 overflow-x-auto text-xs font-mono text-emerald-400 shadow-inner">
                      <pre className="leading-relaxed">
                        {apiDocsData[activeApiDoc].response}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Start Docker Guide */}
              <div className="mt-8 pt-8 border-t border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-green-500/20 text-emerald-600 dark:text-green-400 flex items-center justify-center text-xl">
                    <DatabaseOutlined />
                  </div>
                  <div>
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      Jalankan Seluruh Stack via Docker Compose
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      docker-compose up -d
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link href="/docs/api">
                    <Button
                      type="primary"
                      className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 font-bold rounded-xl h-9 text-xs"
                    >
                      Buka Dokumentasi Lengkap
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- FITUR UNGGULAN SECTION --- */}
        <section
          id="features"
          className="py-28 relative bg-slate-50/80 dark:bg-[#060a13] border-t border-slate-200 dark:border-white/5"
        >
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-20"
            >
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
                Teknologi Kelas Enterprise
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto font-medium">
                Arsitektur modern yang dibangun untuk performa tinggi, keamanan
                data, dan stabilitas operasional bisnis Anda.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <ThunderboltOutlined />,
                  title: "High-Throughput Queue",
                  desc: "Sistem antrean terdistribusi cerdas yang memecah load pengiriman massal tanpa memicu flag spam dari WhatsApp.",
                  gradient: "from-emerald-500/20 to-green-500/20",
                },
                {
                  icon: <RobotOutlined />,
                  title: "Advanced Automation",
                  desc: "Atur balasan otomatis (Auto-reply), chatbot interaktif, dan penjadwalan kampanye berulang dengan mudah.",
                  gradient: "from-green-500/20 to-purple-500/20",
                },
                {
                  icon: <BarChartOutlined />,
                  title: "Real-time Analytics",
                  desc: "Pantau status pesan (Terkirim, Gagal, Dibaca) secara langsung dari dashboard interaktif dengan grafik metrik yang akurat.",
                  gradient: "from-purple-500/20 to-teal-500/20",
                },
              ].map((feat, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.15 }}
                  className="group relative p-8 rounded-[2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-green-500/40 hover:bg-slate-50 dark:hover:bg-[#0b0f19] transition-all duration-300 shadow-xl shadow-slate-200/50 dark:shadow-none hover:-translate-y-2 overflow-hidden"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${feat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  <div className="w-16 h-16 rounded-2xl bg-slate-900 dark:bg-gradient-to-br dark:from-green-500 dark:to-purple-500 flex items-center justify-center text-3xl text-white mb-8 shadow-lg relative z-10">
                    {feat.icon}
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4 relative z-10 group-hover:text-emerald-600 dark:group-hover:text-green-400 transition-colors">
                    {feat.title}
                  </h3>

                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium relative z-10">
                    {feat.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* --- FITUR ADMIN CONSOLE SECTION --- */}
        <section
          id="admin-features"
          className="py-28 relative bg-white dark:bg-[#030712] border-t border-slate-200 dark:border-white/5 overflow-hidden"
        >
          {/* Decorative ambient background */}
          <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-emerald-600/5 dark:bg-purple-600/10 blur-[130px] rounded-full pointer-events-none" />
          <div className="absolute bottom-10 left-0 w-[500px] h-[500px] bg-green-500/5 dark:bg-emerald-600/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="text-center mb-16"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 dark:bg-green-500/10 text-emerald-700 dark:text-green-400 text-xs font-black uppercase tracking-wider mb-5 border border-emerald-200 dark:border-green-500/20 shadow-sm">
                <DashboardOutlined /> KONTROL LENGKAP DALAM SATU TEMPAT
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
                Fitur Admin Console & Gateway
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg max-w-3xl mx-auto font-medium leading-relaxed">
                Eksplorasi modul lengkap yang siap pakai di dalam Dashboard
                Admin ZelviraWA. Dari manajemen perangkat WhatsApp, obrolan live
                chat, asisten AI pintar, hingga otomasi siaran massal.
              </p>
            </motion.div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-12">
              {[
                { key: "all", label: "Semua Fitur (10)" },
                { key: "chat", label: "Koneksi & Chat" },
                { key: "automation", label: "Otomasi & AI" },
                { key: "broadcast", label: "Kampanye & Log" },
                { key: "business", label: "Katalog & Kuota" },
              ].map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveAdminCategory(cat.key as any)}
                  className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all ${
                    activeAdminCategory === cat.key
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-lg"
                      : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Admin Feature Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {adminFeatures
                .filter(
                  (item) =>
                    activeAdminCategory === "all" ||
                    item.category === activeAdminCategory,
                )
                .map((feature, idx) => (
                  <motion.div
                    key={feature.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: idx * 0.08 }}
                    className="group relative p-8 rounded-[2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-green-500/40 hover:bg-slate-50/50 dark:hover:bg-[#0b101c] transition-all duration-300 shadow-xl shadow-slate-200/50 dark:shadow-none hover:-translate-y-2 flex flex-col justify-between overflow-hidden"
                  >
                    {/* Top Icon & Badge */}
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div
                          className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${feature.color} flex items-center justify-center text-white text-2xl shadow-md`}
                        >
                          {feature.icon}
                        </div>
                        <span
                          className={`text-xs font-black px-3 py-1 rounded-full ${feature.tagColor}`}
                        >
                          {feature.badge}
                        </span>
                      </div>

                      <h3 className="text-xl font-black text-slate-900 dark:text-white mb-3 group-hover:text-emerald-600 dark:group-hover:text-green-400 transition-colors">
                        {feature.title}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium mb-6">
                        {feature.desc}
                      </p>

                      <div className="space-y-2.5 mb-6">
                        {feature.highlights.map((highlight, hIdx) => (
                          <div
                            key={hIdx}
                            className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            <CheckCircleFilled className="text-emerald-500 dark:text-green-400 text-xs shrink-0" />
                            <span>{highlight}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Action */}
                    <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        {feature.route}
                      </span>
                      <Link href="/login">
                        <span className="text-xs font-bold text-emerald-600 dark:text-green-400 group-hover:underline flex items-center gap-1">
                          Akses Menu{" "}
                          <ArrowRightOutlined className="text-[10px]" />
                        </span>
                      </Link>
                    </div>
                  </motion.div>
                ))}
            </div>

            {/* Bottom Call to Action Box */}
            <div className="p-8 md:p-12 rounded-[2.5rem] bg-gradient-to-r from-emerald-600 via-teal-600 to-green-500 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="relative z-10 max-w-2xl text-center md:text-left">
                <h3 className="text-2xl md:text-3xl font-black tracking-tight mb-2">
                  Siap Memaksimalkan Operasional WhatsApp Anda?
                </h3>
                <p className="text-white/80 text-sm md:text-base font-medium">
                  Masuk ke Dashboard Console sekarang untuk menghubungkan
                  perangkat, menguji balasan otomatis, atau mulai kampanye
                  siaran massal.
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap gap-4 shrink-0">
                <Link href="/login">
                  <Button
                    size="large"
                    className="bg-white text-slate-900 hover:bg-slate-100 border-none font-black rounded-xl h-12 px-8 shadow-xl"
                  >
                    Buka Admin Console
                  </Button>
                </Link>
                <Link href="/register">
                  <button className="bg-slate-900/60 hover:bg-slate-900/80 text-white border border-white/20 font-black rounded-xl h-12 px-8 transition-all">
                    Daftar Akun Gratis
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* --- DYNAMIC PARTNER / BUSINESS SHOWCASE SECTION --- */}
        <section
          id="showcase"
          className="py-24 relative border-t border-b border-slate-200/50 dark:border-white/5 bg-white/40 dark:bg-[#090d16]/30 backdrop-blur-md"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Info Text */}
              <div className="lg:col-span-5 text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 dark:bg-green-500/10 text-emerald-700 dark:text-green-500 text-xs font-black uppercase tracking-wider mb-8 border border-emerald-200 dark:border-green-500/20 shadow-sm">
                  <ShopOutlined /> Live Integration Showcase
                </div>

                <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-6">
                  Etalase Bisnis <br /> Terhubung Langsung
                </h2>

                <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-6 font-medium">
                  ZelixaWA memberdayakan ribuan pebisnis untuk mengelola katalog
                  mereka dan menerima pesanan langsung via gateway WhatsApp.
                </p>

                <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed mb-8">
                  Sebagai admin, Anda dapat mengaktifkan fitur{" "}
                  <b>Showcase Partner</b> di Dashboard Console untuk
                  mendaftarkan katalog produk bisnis Anda agar tampil secara
                  live di halaman ini.
                </p>

                <div className="p-5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex items-center gap-5 shadow-lg shadow-slate-200/50 dark:shadow-none">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-green-500/20 flex items-center justify-center text-emerald-600 dark:text-green-400 text-2xl border border-emerald-100 dark:border-transparent">
                    <CheckCircleFilled />
                  </div>
                  <div>
                    <div className="text-sm font-black text-slate-900 dark:text-white mb-1">
                      Direct-to-WhatsApp Ordering
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                      Pelanggan klik pesanan, otomatis diarahkan ke chat
                      terformat.
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Live Showcase Window */}
              <div className="lg:col-span-7 relative mt-10 lg:mt-0">
                {/* Glow Backdrop */}
                <div
                  className={`absolute -inset-4 rounded-[3rem] bg-gradient-to-tr ${
                    umkmStore.promoActive
                      ? getPartnerGradient(umkmStore.themeColor).split(" ")[1]
                      : "from-emerald-300/30 to-transparent dark:from-emerald-500/15"
                  } opacity-50 dark:opacity-30 blur-3xl z-0`}
                />

                <AnimatePresence mode="wait">
                  {umkmStore.promoActive ? (
                    <motion.div
                      key="active-store"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`relative z-10 bg-white dark:bg-[#090e1a]/95 text-slate-900 dark:text-white p-8 md:p-10 rounded-[2.5rem] border border-slate-200 dark:border-white/10 backdrop-blur-2xl shadow-2xl text-left transition-all duration-500`}
                    >
                      {/* Shop Header */}
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <span
                            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${isDark ? "bg-green-500/20 text-green-300 border-green-500/30" : "bg-emerald-100 text-emerald-700 border-emerald-200"}`}
                          >
                            {umkmStore.category || "Bisnis & Jasa"}
                          </span>
                          <h3 className="text-3xl font-black tracking-tight mt-4 mb-2">
                            {umkmStore.storeName}
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-gray-400 italic font-medium">
                            "{umkmStore.slogan}"
                          </p>
                        </div>
                        <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-3xl shadow-inner">
                          {umkmStore.logo}
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-gray-300 leading-relaxed mb-8 bg-slate-50 dark:bg-white/5 p-5 rounded-2xl border border-slate-200 dark:border-white/5 font-medium">
                        {umkmStore.description}
                      </p>

                      {/* Products List */}
                      <div className="space-y-4 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
                        {umkmStore.products.map((prod) => {
                          const orderText = `Halo ${umkmStore.storeName}, saya tertarik untuk memesan produk "${prod.name}" (${prod.price}) dari katalog Anda. Mohon info detailnya.`;
                          const waLink = `https://api.whatsapp.com/send?phone=${umkmStore.whatsapp}&text=${encodeURIComponent(orderText)}`;

                          return (
                            <div
                              key={prod.id}
                              className="bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-white/5 hover:border-emerald-300 dark:hover:border-white/10 p-4 rounded-2xl flex justify-between items-center transition-all duration-300 hover:shadow-md"
                            >
                              <div className="max-w-[65%]">
                                <div className="text-sm font-black text-slate-900 dark:text-white mb-1">
                                  {prod.name}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 font-medium">
                                  {prod.description}
                                </div>
                              </div>
                              <div className="text-right flex flex-col sm:flex-row items-end sm:items-center gap-3">
                                <span className="text-sm font-black text-emerald-600 dark:text-green-300">
                                  {prod.price}
                                </span>
                                <a
                                  href={waLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`px-4 py-2 rounded-xl text-xs font-black text-white flex items-center gap-2 shadow-md ${isDark ? getPartnerBtnClass(umkmStore.themeColor) : "bg-emerald-600 hover:bg-emerald-700"}`}
                                >
                                  <WhatsAppOutlined className="text-base" />{" "}
                                  Pesan
                                </a>
                              </div>
                            </div>
                          );
                        })}

                        {umkmStore.products.length === 0 && (
                          <div className="text-center py-10 text-sm text-slate-500 italic font-medium bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5">
                            Belum ada produk di katalog ini.
                          </div>
                        )}
                      </div>

                      {/* Info footer */}
                      <div className="mt-8 border-t border-slate-200 dark:border-white/10 pt-5 flex items-center justify-between text-xs text-slate-500 font-bold uppercase tracking-wider">
                        <span>🚀 Diaktifkan via ZelixaWA Hub</span>
                        <span className="flex items-center gap-1">
                          <CheckCircleFilled
                            className={
                              isDark ? "text-green-500" : "text-emerald-500"
                            }
                          />{" "}
                          Verified Store
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="inactive-store"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="relative z-10 bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white p-10 rounded-[3rem] border border-slate-200 dark:border-white/10 backdrop-blur-2xl shadow-2xl text-center py-20"
                    >
                      <ShopOutlined className="text-6xl text-slate-300 dark:text-gray-600 mb-6 animate-bounce" />
                      <h3 className="text-2xl font-black mb-3">
                        Live Showcase Nonaktif
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-gray-400 max-w-md mx-auto mb-8 font-medium leading-relaxed">
                        Masuk ke menu admin console, atur profil bisnis Anda,
                        dan nyalakan saklar Integrasi untuk menampilkan
                        storefront interaktif Anda secara live di sini.
                      </p>
                      <Link href="/login">
                        <Button
                          type="primary"
                          size="large"
                          className="bg-emerald-600 dark:bg-emerald-500 hover:opacity-90 border-none font-bold rounded-xl shadow-lg shadow-emerald-500/30"
                        >
                          Login Admin untuk Konfigurasi
                        </Button>
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* --- PRICING SECTION --- */}
        <section id="pricing" className="py-28 relative">
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-24"
            >
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
                Pilihan Paket Berlangganan
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto font-medium">
                Pilih kapasitas pengiriman yang sesuai dengan ukuran dan
                kebutuhan operasional bisnis Anda.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
              {pricingTiers.map((tier, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: tier.isPopular ? 1.05 : 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.12 }}
                  className={`relative p-8 md:p-10 rounded-[2.5rem] transition-all duration-300 hover:-translate-y-3 backdrop-blur-xl ${
                    tier.isPopular
                      ? "bg-white dark:bg-[#0b101c]/90 border-2 border-emerald-500 dark:border-emerald-400/60 shadow-2xl shadow-emerald-500/20 dark:shadow-[0_20px_50px_rgba(16,185,129,0.15)] z-10"
                      : "bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-xl dark:shadow-none"
                  } ${isDark ? tier.glow : ""}`}
                >
                  {tier.isPopular && (
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-600 to-green-500 dark:from-emerald-400 dark:to-teal-500 text-white dark:text-gray-950 px-6 py-2 rounded-full text-xs font-black tracking-widest shadow-lg">
                      REKOMENDASI PEBISNIS
                    </div>
                  )}

                  <h3
                    className={`text-xl font-black mb-4 ${tier.isPopular ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-white"}`}
                  >
                    {tier.name}
                  </h3>
                  <div className="flex items-end gap-1 mb-6">
                    <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                      {tier.price}
                    </span>
                    <span className="text-slate-500 font-bold mb-2 text-sm">
                      {tier.period}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 mb-8 text-sm h-14 leading-relaxed font-medium">
                    {tier.description}
                  </p>

                  <button
                    className={`w-full py-4 rounded-2xl font-black text-sm transition-all mb-10 ${
                      tier.isPopular
                        ? "bg-gradient-to-r from-emerald-600 to-green-500 dark:from-emerald-500 dark:to-teal-500 hover:opacity-95 text-white shadow-lg shadow-emerald-500/30 dark:shadow-emerald-500/20"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-900 dark:text-white border border-slate-200 dark:border-white/5"
                    }`}
                  >
                    {tier.buttonText}
                  </button>

                  <div className="space-y-5">
                    {tier.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center ${tier.isPopular ? "bg-emerald-100 dark:bg-green-500/20 text-emerald-600 dark:text-green-400" : "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400"}`}
                        >
                          <CheckCircleFilled className="text-xs" />
                        </div>
                        <span className="text-slate-700 dark:text-slate-300 text-sm font-bold">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* --- PROFESSIONAL TECH FOOTER --- */}
      <ClientFooter />
    </div>
  );
}
