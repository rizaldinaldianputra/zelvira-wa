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
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
          <h1 className="text-3xl font-black mb-8">
            Syarat & Ketentuan Penggunaan
          </h1>
          <div className="space-y-6 text-slate-600 dark:text-slate-400 leading-relaxed">
            <p>
              <strong>Terakhir Diperbarui: 1 Januari 2024</strong>
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              1. Penerimaan Syarat
            </h3>
            <p>
              Dengan mengakses atau menggunakan layanan ZelixaWA, Anda setuju
              untuk terikat oleh Syarat dan Ketentuan ini. Jika Anda tidak
              setuju, mohon untuk tidak menggunakan layanan kami.
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              2. Penggunaan Layanan
            </h3>
            <p>
              Anda dilarang menggunakan ZelixaWA untuk mengirimkan pesan spam,
              konten ilegal, atau hal-hal yang melanggar kebijakan WhatsApp
              (WhatsApp Commerce Policy). Segala bentuk pelanggaran dapat
              berakibat pada pemblokiran akun tanpa pengembalian dana.
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              3. Kebijakan Privasi
            </h3>
            <p>
              Data pribadi Anda akan dikelola sesuai dengan Kebijakan Privasi
              kami. Kami tidak menjual data kontak atau isi pesan Anda kepada
              pihak ketiga.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
