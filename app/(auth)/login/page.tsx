"use client";

import React, { useEffect } from "react";
import { Form, Input, Button, message, Checkbox, Divider } from "antd";
import {
  MailOutlined,
  LockOutlined,
  ArrowRightOutlined,
  MessageOutlined,
  ArrowLeftOutlined,
  NumberOutlined,
  GoogleOutlined,
  WhatsAppOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../../store/auth.store";
import { useLogin } from "../../../hooks/useLogin";
import { authService } from "../../../services/auth.service";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

type ViewState = "login" | "forgot" | "otp" | "reset" | "wa-login" | "wa-otp";

export default function LoginPage() {
  const { setTheme } = useTheme();
  const { token, setAuth } = useAuthStore();
  const router = useRouter();
  const [isClient, setIsClient] = React.useState(false);

  useEffect(() => {
    setTheme("light");
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get("token");
    const oauthError = params.get("error");

    if (oauthToken) {
      authService
        .getMeWithToken(oauthToken)
        .then((data) => {
          setAuth(data.token || oauthToken, {
            id: data.id,
            username: data.username,
            email: data.email,
            role: data.role,
            accessibleMenus: data.accessibleMenus,
          });
          message.success("Login Google berhasil!");
          router.replace("/dashboard");
        })
        .catch(() => {
          message.error("Gagal memverifikasi sesi Google Login.");
        });
      return;
    }

    if (oauthError) {
      message.error(`Google login gagal: ${oauthError}`);
    }

    if (token) {
      router.push("/dashboard");
    }
  }, [isClient, token, router, setAuth]);

  const {
    loading,
    view,
    setView,
    onLogin,
    onWaLogin,
    onWaVerifyOtp,
    onForgot,
    onVerifyOtp,
    onReset,
  } = useLogin();

  return (
    <div className="min-h-screen flex w-full bg-[#f8fafc] font-sans">
      {/* Left side - Decorative */}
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
            Supercharge your
            <br />
            WhatsApp Campaigns
          </h1>
          <p className="text-lg text-emerald-100/80 mb-10 leading-relaxed font-light">
            Zelvira Broadcast helps you reach thousands of customers instantly
            with personalized, targeted messages that drive engagement and
            sales.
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
              Trusted by <span className="font-bold text-white">500+</span>{" "}
              businesses
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Forms */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-white relative">
        <div className="w-full max-w-md relative z-10">
          <img
            src="/logoappstrans.png"
            alt="Zelvira Logo"
            className="lg:hidden w-12 h-12 object-contain mb-8"
          />

          {/* ==================================================== */}
          {/* LOGIN VIEW */}
          {/* ==================================================== */}
          {view === "login" && (
            <>
              <h2 className="text-4xl font-bold text-gray-900 mb-1">
                Welcome back
              </h2>

              <p className="text-gray-500 mb-6">
                Please enter your details to sign in.
              </p>

              <Form
                name="login_form"
                initialValues={{ remember: true }}
                onFinish={onLogin}
                requiredMark={false}
                layout="vertical"
                size="large"
              >
                <Form.Item
                  name="email"
                  className="mb-3"
                  label={
                    <span className="text-sm font-medium text-gray-700 ">
                      Email Address
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please input your email!" },
                    { type: "email", message: "Please enter a valid email!" },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined className="text-gray-400 mr-2" />}
                    placeholder="admin@zelvira.com"
                    className="!h-11 !rounded-xl dark:!bg-slate-900 dark:!border-slate-700 "
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  className="mb-3"
                  label={
                    <span className="text-sm font-medium text-gray-700 ">
                      Password
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please input your password!" },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400 mr-2" />}
                    placeholder="••••••••"
                    className="!h-11 !rounded-xl dark:!bg-slate-900 dark:!border-slate-700 "
                  />
                </Form.Item>

                <div className="flex items-center justify-between mb-6">
                  <Form.Item name="remember" valuePropName="checked" noStyle>
                    <Checkbox>Remember me</Checkbox>
                  </Form.Item>

                  <a
                    onClick={() => setView("forgot")}
                    className="text-sm !text-emerald-600 hover:!text-emerald-700 font-medium cursor-pointer"
                  >
                    Forgot Password?
                  </a>
                </div>

                <Form.Item className="mb-4">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full !h-11 !rounded-xl !bg-emerald-600 hover:!bg-emerald-700 !border-none font-semibold shadow-lg hover:shadow-emerald-500/30 transition-all"
                  >
                    Sign In
                    {!loading && <ArrowRightOutlined className="ml-2" />}
                  </Button>
                </Form.Item>

                <Divider className="!my-4">
                  <span className="text-xs text-gray-400 tracking-wider">
                    OR CONTINUE WITH
                  </span>
                </Divider>

                <div className="flex gap-4 mb-6">
                  <Button
                    size="large"
                    onClick={() => {
                      window.location.href = authService.getGoogleStartUrl();
                    }}
                    className="flex-1 !h-11 !rounded-xl !bg-red-500 hover:!bg-red-600 !border-none !text-white transition-colors"
                  >
                    <GoogleOutlined className="text-white" /> Google
                  </Button>
                  <Button
                    size="large"
                    onClick={() => setView("wa-login")}
                    className="flex-1 !h-11 !rounded-xl !bg-green-600 hover:!bg-green-700 !border-none !text-white transition-colors"
                  >
                    <WhatsAppOutlined className="text-white" /> WhatsApp
                  </Button>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-500 ">
                    Don't have an account?
                    <a
                      href="/register"
                      className="ml-1 !text-emerald-600 hover:!text-emerald-700 font-medium"
                    >
                      Request Access
                    </a>
                  </p>
                </div>
              </Form>
            </>
          )}

          {/* ==================================================== */}
          {/* WHATSAPP LOGIN VIEW */}
          {/* ==================================================== */}
          {view === "wa-login" && (
            <>
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => setView("login")}
                className="mb-4 -ml-4 text-gray-500 hover:text-gray-900 font-medium"
              >
                Back to email login
              </Button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Login with WhatsApp
              </h2>
              <p className="text-gray-500 mb-8 font-medium">
                Enter your WhatsApp number to receive an OTP.
              </p>

              <Form
                onFinish={onWaLogin}
                layout="vertical"
                size="large"
                requiredMark={false}
              >
                <Form.Item
                  name="phone"
                  className="mb-4"
                  label={
                    <span className="text-sm font-semibold text-gray-700 ">
                      WhatsApp Number
                    </span>
                  }
                  rules={[
                    {
                      required: true,
                      message: "Please input your WhatsApp number!",
                    },
                  ]}
                >
                  <PhoneInput
                    country={"id"}
                    placeholder="Masukan Nomer Handphone"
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
                    containerClass="!rounded-xl hover:!border-green-400 focus-within:!border-green-500 !bg-gray-50/50 hover:!bg-white focus-within:!bg-white transition-all shadow-sm border border-gray-300 w-full flex items-center"
                  />
                </Form.Item>
                <Form.Item className="mt-4">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full !h-11 !rounded-xl !text-base font-semibold !bg-green-600 hover:!bg-green-700 !border-none shadow-lg shadow-green-500/30 transition-all"
                  >
                    Send WhatsApp OTP
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}

          {/* ==================================================== */}
          {/* WHATSAPP OTP VIEW */}
          {/* ==================================================== */}
          {view === "wa-otp" && (
            <>
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => setView("wa-login")}
                className="mb-4 -ml-4 text-gray-500 hover:text-gray-900 font-medium"
              >
                Back
              </Button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Check your WhatsApp
              </h2>
              <p className="text-gray-500 mb-8 font-medium">
                We've sent a 6-digit OTP to your WhatsApp.
              </p>

              <Form
                onFinish={onWaVerifyOtp}
                layout="vertical"
                size="large"
                requiredMark={false}
              >
                <Form.Item
                  name="otp"
                  className="mb-4"
                  label={
                    <span className="text-sm font-semibold text-gray-700 ">
                      Verification Code (try 123456)
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please input the OTP!" },
                    { len: 6, message: "OTP must be 6 digits" },
                  ]}
                >
                  <Input
                    prefix={<NumberOutlined className="text-gray-400 mr-2" />}
                    placeholder="123456"
                    className="!rounded-xl !h-11 hover:!border-green-400 focus:!border-green-500 !bg-gray-50/50 hover:!bg-white focus:!bg-white transition-all shadow-sm tracking-[0.5em] font-mono text-center"
                    maxLength={6}
                  />
                </Form.Item>
                <Form.Item className="mt-4">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full !h-11 !rounded-xl !text-base font-semibold !bg-green-600 hover:!bg-green-700 !border-none shadow-lg shadow-green-500/30 transition-all"
                  >
                    Verify & Login
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}

          {/* ==================================================== */}
          {/* FORGOT PASSWORD VIEW */}
          {/* ==================================================== */}
          {view === "forgot" && (
            <>
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => setView("login")}
                className="mb-4 -ml-4 text-gray-500 hover:text-gray-900 font-medium"
              >
                Back to login
              </Button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Forgot password?
              </h2>
              <p className="text-gray-500 mb-8 font-medium">
                No worries, we'll send you recovery instructions.
              </p>

              <Form
                onFinish={onForgot}
                layout="vertical"
                size="large"
                requiredMark={false}
              >
                <Form.Item
                  name="email"
                  className="mb-4"
                  label={
                    <span className="text-sm font-semibold text-gray-700 ">
                      Email Address
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please input your email!" },
                    { type: "email", message: "Please enter a valid email!" },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined className="text-gray-400 mr-2" />}
                    placeholder="admin@zelvira.com"
                    className="!rounded-xl !h-11 hover:!border-emerald-400 focus:!border-emerald-500 !bg-gray-50/50 hover:!bg-white focus:!bg-white transition-all shadow-sm"
                  />
                </Form.Item>
                <Form.Item className="mt-4">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full !h-11 !rounded-xl !text-base font-semibold !bg-emerald-600 hover:!bg-emerald-700 !border-none shadow-lg transition-all"
                  >
                    Send OTP
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}

          {/* ==================================================== */}
          {/* EMAIL OTP VIEW */}
          {/* ==================================================== */}
          {view === "otp" && (
            <>
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => setView("forgot")}
                className="mb-4 -ml-4 text-gray-500 hover:text-gray-900 font-medium"
              >
                Back
              </Button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Check your email
              </h2>
              <p className="text-gray-500 mb-8 font-medium">
                We've sent a 6-digit verification code to your email.
              </p>

              <Form
                onFinish={onVerifyOtp}
                layout="vertical"
                size="large"
                requiredMark={false}
              >
                <Form.Item
                  name="otp"
                  className="mb-4"
                  label={
                    <span className="text-sm font-semibold text-gray-700 ">
                      Verification Code (try 123456)
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please input the OTP!" },
                    { len: 6, message: "OTP must be 6 digits" },
                  ]}
                >
                  <Input
                    prefix={<NumberOutlined className="text-gray-400 mr-2" />}
                    placeholder="123456"
                    className="!rounded-xl !h-11 hover:!border-emerald-400 focus:!border-emerald-500 !bg-gray-50/50 hover:!bg-white focus:!bg-white transition-all shadow-sm tracking-[0.5em] font-mono text-center"
                    maxLength={6}
                  />
                </Form.Item>
                <Form.Item className="mt-4">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full !h-11 !rounded-xl !text-base font-semibold !bg-emerald-600 hover:!bg-emerald-700 !border-none shadow-lg transition-all"
                  >
                    Verify Code
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}

          {/* ==================================================== */}
          {/* RESET PASSWORD VIEW */}
          {/* ==================================================== */}
          {view === "reset" && (
            <>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Set new password
              </h2>
              <p className="text-gray-500 mb-8 font-medium">
                Your new password must be different from previously used
                passwords.
              </p>

              <Form
                onFinish={onReset}
                layout="vertical"
                size="large"
                requiredMark={false}
              >
                <Form.Item
                  name="password"
                  className="mb-4"
                  label={
                    <span className="text-sm font-semibold text-gray-700 ">
                      New Password
                    </span>
                  }
                  rules={[
                    {
                      required: true,
                      message: "Please input your new password!",
                    },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400 mr-2" />}
                    placeholder="••••••••"
                    className="!rounded-xl !h-11 hover:!border-emerald-400 focus:!border-emerald-500 !bg-gray-50/50 hover:!bg-white focus:!bg-white transition-all shadow-sm"
                  />
                </Form.Item>
                <Form.Item
                  name="confirmPassword"
                  className="mb-4"
                  label={
                    <span className="text-sm font-semibold text-gray-700 ">
                      Confirm Password
                    </span>
                  }
                  dependencies={["password"]}
                  rules={[
                    {
                      required: true,
                      message: "Please confirm your new password!",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("password") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error("The new passwords do not match!"),
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400 mr-2" />}
                    placeholder="••••••••"
                    className="!rounded-xl !h-11 hover:!border-emerald-400 focus:!border-emerald-500 !bg-gray-50/50 hover:!bg-white focus:!bg-white transition-all shadow-sm"
                  />
                </Form.Item>
                <Form.Item className="mt-4">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full !h-11 !rounded-xl !text-base font-semibold !bg-emerald-600 hover:!bg-emerald-700 !border-none shadow-lg transition-all"
                  >
                    Reset Password
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
