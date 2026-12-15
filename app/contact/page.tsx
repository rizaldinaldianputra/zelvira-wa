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
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-black mb-8 text-center">
            Hubungi Sales
          </h1>
          <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
            <form className="space-y-6">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Email Perusahaan
                </label>
                <input
                  type="email"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3"
                  placeholder="john@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Pesan & Kebutuhan
                </label>
                <textarea
                  rows={4}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3"
                  placeholder="Jelaskan kebutuhan volume pesan Anda..."
                ></textarea>
              </div>
              <button className="w-full bg-blue-600 text-white font-bold rounded-xl py-4 hover:bg-blue-700 transition-colors">
                Kirim Permintaan
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
