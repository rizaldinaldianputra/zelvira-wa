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
          <h1 className="text-4xl md:text-5xl font-black mb-6">
            Pilih Paket Terbaik Anda
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400">
            Transparan, tanpa biaya tersembunyi. Sesuai skala bisnis Anda.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Starter",
              price: "Rp 99.000",
              feats: ["1 Device", "2.500 Pesan/bln", "Support Email"],
            },
            {
              name: "Pro",
              price: "Rp 299.000",
              feats: [
                "3 Device",
                "10.000 Pesan/bln",
                "Priority Support",
                "API Access",
              ],
              popular: true,
            },
            {
              name: "Enterprise",
              price: "Hubungi Sales",
              feats: [
                "Unlimited Devices",
                "Unlimited Messages",
                "Dedicated Account Manager",
                "Custom Integration",
              ],
            },
          ].map((plan, i) => (
            <div
              key={i}
              className={`bg-white dark:bg-slate-900 p-8 rounded-3xl border ${plan.popular ? "border-blue-500 shadow-blue-500/20 shadow-2xl" : "border-slate-200 dark:border-slate-800 shadow-xl"}`}
            >
              {plan.popular && (
                <div className="bg-blue-600 text-white text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full w-max mb-4">
                  Paling Laris
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <div className="text-4xl font-black mb-6">{plan.price}</div>
              <ul className="space-y-4 mb-8">
                {plan.feats.map((f, j) => (
                  <li key={j} className="flex items-center gap-3">
                    <CheckCircleFilled className="text-blue-500" /> {f}
                  </li>
                ))}
              </ul>
              <button
                className={`w-full py-3 rounded-xl font-bold ${plan.popular ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"}`}
              >
                Pilih Paket
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
