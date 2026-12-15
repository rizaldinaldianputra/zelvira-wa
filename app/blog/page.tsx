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
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-black mb-6">Blog Tech</h1>
          <p className="text-xl text-slate-600 dark:text-slate-400">
            Insight terbaru seputar teknologi dan pembaruan ZelixaWA.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800"
            >
              <div className="h-48 bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
                <span className="text-slate-400">Gambar Ilustrasi</span>
              </div>
              <div className="p-6">
                <div className="text-sm text-blue-600 dark:text-blue-400 font-bold mb-2">
                  Pembaruan API
                </div>
                <h3 className="text-xl font-bold mb-3">
                  Rilis v2.0: Performa Lebih Cepat dan Stabil
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4 text-sm line-clamp-3">
                  Pembaruan signifikan pada infrastruktur core ZelixaWA membawa
                  kecepatan pengiriman pesan hingga 3x lipat lebih cepat
                  dibanding sebelumnya...
                </p>
                <a
                  href="#"
                  className="text-blue-600 dark:text-blue-400 font-semibold text-sm"
                >
                  Baca selengkapnya &rarr;
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
