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
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-black mb-8 text-center">
            Tentang Kami
          </h1>
          <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-2xl font-bold mb-4">Visi Kami</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
              ZelixaWA dibangun dengan satu tujuan: Menyederhanakan komunikasi
              bisnis. Kami percaya bahwa setiap bisnis, besar maupun kecil,
              berhak atas alat komunikasi yang handal, cepat, dan otomatis untuk
              menjangkau pelanggan mereka.
            </p>
            <h2 className="text-2xl font-bold mb-4">Perjalanan Kami</h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Berawal dari sebuah tool internal pada tahun 2023, kini ZelixaWA
              telah berkembang menjadi infrastruktur pesan yang melayani lebih
              dari ribuan bisnis di seluruh dunia. Kami didukung oleh tim
              engineering berbakat yang terus berinovasi.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
