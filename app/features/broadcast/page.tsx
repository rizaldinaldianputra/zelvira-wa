"use client";
import { ClientNavbar } from "@/components/layout/ClientNavbar";
import React from "react";
import Link from "next/link";
import {
  ArrowLeftOutlined,
  BuildOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";

export default function Page() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      <ClientNavbar />
      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mt-12">
          <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-3xl flex items-center justify-center text-4xl mb-8 shadow-sm mx-auto">
            <BuildOutlined />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6">
            Broadcast Dashboard
          </h1>
          <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 text-left">
            <h2 className="text-2xl font-bold mb-4">
              Informasi Broadcast Dashboard
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              Ini adalah halaman <strong>Broadcast Dashboard</strong>. Konten
              detail untuk bagian ini telah disiapkan untuk diintegrasikan
              dengan sistem CMS atau diisi langsung oleh tim content writer
              Anda.
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              ZelixaWA memastikan semua halaman dapat disesuaikan dengan mudah.
              Silakan mengedit kode di dalam{" "}
              <code>app/broadcast-dashboard/page.tsx</code> untuk menambahkan
              konten spesifik.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
