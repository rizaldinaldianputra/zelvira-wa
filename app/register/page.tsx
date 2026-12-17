"use client";

import React, { useState, useEffect } from "react";
import { Form, Input, Button, App, Tag, Checkbox, Modal } from "antd";
import {
  MailOutlined,
  LockOutlined,
  ArrowRightOutlined,
  MessageOutlined,
  UserOutlined,
  ShopOutlined,
  NumberOutlined,
  ArrowLeftOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import { getApiUrl } from "@/lib/axios";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

export default function RegisterPage() {
  const { setTheme } = useTheme();
  const { message } = App.useApp();
  useEffect(() => {
    setTheme("light");
  }, [setTheme]);

  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"register" | "otp">("register");
  const router = useRouter();
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [termsHtml, setTermsHtml] = useState("");

  useEffect(() => {
    fetch(`${getApiUrl()}/auth/terms`)
      .then((r) => r.json())
      .then((d) => setTermsHtml(d?.contentHtml || ""))
      .catch(() => {});
  }, []);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const payload = {
        username: values.name?.trim(),
        email: values.email?.trim(),
        password: values.password,
        organizationName: values.business?.trim(),
        phoneNumber: values.phoneNumber,
        tier: "Free",
        termsAccepted: Boolean(values.termsAccepted),
      };
      const API_URL = getApiUrl();
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        message.success("Registrasi berhasil! Akun Free Anda telah aktif dan siap digunakan.");
        setRegisteredEmail(values.email);
        setTimeout(() => {
          router.push("/login");
        }, 1200);
      } else {
        const errorText = await res.text();
        let errMsg = "Registrasi gagal.";
        try {
          const errObj = JSON.parse(errorText);
          errMsg = errObj.message || errObj.error || errMsg;
        } catch {
          if (errorText) errMsg = errorText;
        }
        message.error(errMsg);
      }
    } catch {
      message.error("Terjadi kesalahan koneksi server saat registrasi.");
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (values: any) => {
    setLoading(true);
    try {
      const API_URL = getApiUrl();
      const res = await fetch(`${API_URL}/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: registeredEmail, otp: values.otp }),
      });
      if (res.ok) {
        message.success("Akun berhasil diaktivasi! Silakan login.");
        router.push("/login");
      } else {
        const errorText = await res.text();
        let errMsg = "Kode OTP tidak valid.";
        try {
          const errObj = JSON.parse(errorText);
          errMsg = errObj.message || errMsg;
        } catch {
          if (errorText) errMsg = errorText;
        }
        message.error(errMsg);
      }
    } catch {
      message.error("Gagal melakukan aktivasi akun.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-[#f8fafc] font-sans">
      {/* Left side - Decorative Green */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-emerald-700 via-green-800 to-teal-900 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-white/10 rounded-full blur-[80px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-emerald-500/30 rounded-full blur-[100px]" />

        <div className="relative z-10 text-white max-w-lg">
          <img
            src="/logoappstrans.png"
            alt="Zelvira Logo"
            className="w-16 h-16 object-contain mb-8 drop-shadow-2xl"
          />
          <h1 className="text-5xl font-extrabold mb-6 tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-emerald-200">
            Mulai Akselerasi
            <br />
            Bisnis Anda.
          </h1>
          <p className="text-lg text-emerald-100/80 mb-10 leading-relaxed font-light">
            Bergabung dengan ribuan UMKM dan enterprise menggunakan engine
            ZelviraWA untuk melipatgandakan interaksi pelanggan secara otomatis.
          </p>

          <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-2xl backdrop-blur-sm border border-white/10 w-max">
            <div className="flex -space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 border-2 border-emerald-800 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                JD
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 border-2 border-emerald-800 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                AM
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 border-2 border-emerald-800 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                SR
              </div>
            </div>
            <div className="text-sm font-medium text-white/90">
              Dipercaya oleh <span className="font-bold text-white">500+</span> bisnis
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-20 bg-white relative overflow-y-auto">
        <div className="w-full max-w-md relative z-10 py-6">
          <img
            src="/logoappstrans.png"
            alt="Zelvira Logo"
            className="lg:hidden w-12 h-12 object-contain mb-8"
          />

          {view === "register" && (
            <>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Daftar Akun Baru
              </h2>
              <p className="text-gray-500 mb-5 font-medium text-sm">
                Isi formulir di bawah ini untuk memulai dengan paket gratis.
              </p>

              {/* Default Free Tier Badge */}
              <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                    <CheckCircleFilled className="text-lg" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-emerald-950">
                      Paket Awal: Free Tier
                    </div>
                    <div className="text-xs text-emerald-700">
                      1 Device • 100 Kontak • 500 Pesan/bulan
                    </div>
                  </div>
                </div>
                <Tag color="green" className="!mr-0 font-bold">
                  GRATIS
                </Tag>
              </div>

              <Form
                name="register_form"
                onFinish={onFinish}
                layout="vertical"
                size="large"
                requiredMark={false}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                  <Form.Item
                    name="name"
                    label={
                      <span className="text-sm font-semibold text-gray-700">
                        Nama Lengkap
                      </span>
                    }
                    rules={[{ required: true, message: "Masukkan nama Anda!" }]}
                    className="mb-4"
                  >
                    <Input
                      prefix={<UserOutlined className="text-gray-400 mr-2" />}
                      placeholder="John Doe"
                      className="!rounded-xl !px-4 !py-2.5 !bg-gray-50/50 hover:!bg-white focus:!bg-white hover:!border-emerald-400 focus:!border-emerald-500 border-gray-300 transition-all shadow-sm"
                    />
                  </Form.Item>

                  <Form.Item
                    name="business"
                    label={
                      <span className="text-sm font-semibold text-gray-700">
                        Nama Bisnis / Toko
                      </span>
                    }
                    rules={[
                      { required: true, message: "Masukkan nama bisnis Anda!" },
                    ]}
                    className="mb-4"
                  >
                    <Input
                      prefix={<ShopOutlined className="text-gray-400 mr-2" />}
                      placeholder="Zelvira Store"
                      className="!rounded-xl !px-4 !py-2.5 !bg-gray-50/50 hover:!bg-white focus:!bg-white hover:!border-emerald-400 focus:!border-emerald-500 border-gray-300 transition-all shadow-sm"
                    />
                  </Form.Item>
                </div>

                <Form.Item
                  name="email"
                  label={
                    <span className="text-sm font-semibold text-gray-700">
                      Email
                    </span>
                  }
                  rules={[
                    { required: true, message: "Masukkan email!" },
                    { type: "email", message: "Masukkan email yang valid!" },
                  ]}
                  className="mb-4"
                >
                  <Input
                    prefix={<MailOutlined className="text-gray-400 mr-2" />}
                    placeholder="user@example.com"
                    className="!rounded-xl !px-4 !py-2.5 !bg-gray-50/50 hover:!bg-white focus:!bg-white hover:!border-emerald-400 focus:!border-emerald-500 border-gray-300 transition-all shadow-sm"
                  />
                </Form.Item>

                <Form.Item
                  name="phoneNumber"
                  label={
                    <span className="text-sm font-semibold text-gray-700">
                      No. WhatsApp
                    </span>
                  }
                  rules={[
                    { required: true, message: "Masukkan nomor WhatsApp!" },
                  ]}
                  className="mb-4"
                >
                  <PhoneInput
                    country={"id"}
                    placeholder="Nomor Handphone WhatsApp"
                    inputStyle={{
                      width: "100%",
                      height: "44px",
                      borderRadius: "12px",
                      backgroundColor: "transparent",
                      border: "none",
                      paddingLeft: "48px",
                    }}
                    buttonStyle={{
                      border: "none",
                      backgroundColor: "transparent",
                      paddingLeft: "8px",
                      borderRadius: "12px 0 0 12px",
                    }}
                    containerClass="!rounded-xl hover:!border-emerald-400 focus-within:!border-emerald-500 !bg-gray-50/50 hover:!bg-white focus-within:!bg-white transition-all shadow-sm border border-gray-300 w-full flex items-center"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label={
                    <span className="text-sm font-semibold text-gray-700">
                      Password
                    </span>
                  }
                  rules={[
                    { required: true, message: "Masukkan password!" },
                    { min: 6, message: "Password minimal 6 karakter!" },
                  ]}
                  className="mb-6"
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400 mr-2" />}
                    placeholder="••••••••"
                    className="!rounded-xl !px-4 !py-2.5 !bg-gray-50/50 hover:!bg-white focus:!bg-white hover:!border-emerald-400 focus:!border-emerald-500 border-gray-300 transition-all shadow-sm"
                  />
                </Form.Item>

                <Form.Item
                  name="termsAccepted"
                  valuePropName="checked"
                  rules={[
                    {
                      validator: (_, val) =>
                        val
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error("Anda harus menyetujui Syarat & Ketentuan!")
                            ),
                    },
                  ]}
                  className="mb-5"
                >
                  <Checkbox>
                    <span className="text-xs sm:text-sm text-gray-600">
                      Saya telah membaca dan menyetujui{" "}
                      <button
                        type="button"
                        onClick={() => setTermsModalOpen(true)}
                        className="text-emerald-600 hover:text-emerald-700 font-semibold underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        Syarat &amp; Ketentuan
                      </button>
                    </span>
                  </Checkbox>
                </Form.Item>

                <Form.Item className="mb-0">
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="w-full !h-12 !rounded-xl !text-base font-semibold !bg-emerald-600 hover:!bg-emerald-700 !border-none shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center group"
                    loading={loading}
                  >
                    Daftar Gratis Sekarang
                    {!loading && (
                      <ArrowRightOutlined className="ml-2 group-hover:translate-x-1 transition-transform" />
                    )}
                  </Button>
                </Form.Item>

                <div className="text-center mt-6">
                  <p className="text-sm text-gray-500 font-medium">
                    Sudah memiliki akun?{" "}
                    <Link
                      href="/login"
                      className="!text-emerald-600 hover:!text-emerald-700 font-semibold transition-colors"
                    >
                      Masuk ke Console
                    </Link>
                  </p>
                </div>
              </Form>
            </>
          )}

          {view === "otp" && (
            <>
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => setView("register")}
                className="mb-4 -ml-4 text-gray-500 hover:text-gray-900 font-medium"
              >
                Kembali
              </Button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Aktivasi Akun
              </h2>
              <p className="text-gray-500 mb-8 font-medium">
                Masukkan 6 digit kode OTP aktivasi akun Anda.
              </p>

              <Form
                onFinish={onVerifyOtp}
                layout="vertical"
                size="large"
                requiredMark={false}
              >
                <Form.Item
                  name="otp"
                  className="mb-6"
                  label={
                    <span className="text-sm font-semibold text-gray-700">
                      Kode Verifikasi (OTP)
                    </span>
                  }
                  rules={[
                    { required: true, message: "Masukkan kode OTP!" },
                    { len: 6, message: "OTP harus 6 digit" },
                  ]}
                >
                  <Input
                    prefix={<NumberOutlined className="text-gray-400 mr-2" />}
                    placeholder="123456"
                    className="!rounded-xl !h-14 !px-4 hover:!border-emerald-400 focus:!border-emerald-500 !bg-gray-50/50 hover:!bg-white focus:!bg-white border-gray-300 transition-all shadow-sm tracking-[0.5em] font-mono text-center"
                    maxLength={6}
                  />
                </Form.Item>
                <Form.Item
                  name="termsAccepted"
                  valuePropName="checked"
                  rules={[
                    {
                      validator: (_, val) =>
                        val
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error("Anda harus menyetujui Syarat & Ketentuan!")
                            ),
                    },
                  ]}
                  className="mb-5"
                >
                  <Checkbox>
                    <span className="text-xs sm:text-sm text-gray-600">
                      Saya telah membaca dan menyetujui{" "}
                      <button
                        type="button"
                        onClick={() => setTermsModalOpen(true)}
                        className="text-emerald-600 hover:text-emerald-700 font-semibold underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        Syarat &amp; Ketentuan
                      </button>
                    </span>
                  </Checkbox>
                </Form.Item>

                <Form.Item className="mb-0">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full !h-14 !rounded-xl !text-base font-semibold !bg-emerald-600 hover:!bg-emerald-700 !border-none shadow-lg transition-all"
                  >
                    Verifikasi & Masuk
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}
        </div>
      </div>

      <Modal
        open={termsModalOpen}
        onCancel={() => setTermsModalOpen(false)}
        footer={[
          <Button key="ok" type="primary" onClick={() => setTermsModalOpen(false)} className="!bg-emerald-600">
            Tutup
          </Button>,
        ]}
        title="Syarat & Ketentuan Penggunaan"
        width={620}
      >
        <div
          className="max-h-96 overflow-y-auto rounded-xl border border-gray-200 p-4 prose prose-sm max-w-none text-gray-700"
          dangerouslySetInnerHTML={{
            __html:
              termsHtml ||
              "<p>Dengan mendaftar di Zelvira WA Gateway, Anda setuju untuk menggunakan layanan sesuai hukum yang berlaku dan tidak melakukan spam.</p>",
          }}
        />
      </Modal>
    </div>
  );
}
