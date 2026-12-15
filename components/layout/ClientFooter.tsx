"use client";

import React from "react";
import Link from "next/link";
import {
  GithubOutlined,
  TwitterOutlined,
  LinkedinOutlined,
  MailOutlined,
  ArrowRightOutlined,
  GlobalOutlined,
  CustomerServiceOutlined,
} from "@ant-design/icons";

const footerMenus = [
  {
    title: "Produk & Fitur",
    links: [
      { label: "REST API Docs", href: "/docs/api" },
      { label: "Webhook Integration", href: "/docs/webhook" },
      { label: "Broadcast Dashboard", href: "/features/broadcast" },
      { label: "Node.js SDK", href: "/docs/sdk" },
      { label: "Harga & Paket", href: "/pricing" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang Kami", href: "/about" },
      { label: "Karir", href: "/careers" },
      { label: "Partner Showcase", href: "/showcase" },
      { label: "Blog Teknologi", href: "/blog" },
      { label: "Hubungi Sales", href: "/contact" },
    ],
  },
  {
    title: "Dukungan",
    links: [
      { label: "Dokumentasi", href: "/docs" },
      { label: "Pusat Bantuan", href: "/contact" },
      { label: "Status API", href: "/status" },
      { label: "Kebijakan Privasi", href: "/privacy" },
      { label: "Syarat & Ketentuan", href: "/terms" },
    ],
  },
];

const socialLinks = [
  {
    label: "Twitter",
    href: "#",
    icon: <TwitterOutlined />,
  },
  {
    label: "Github",
    href: "#",
    icon: <GithubOutlined />,
  },
  {
    label: "LinkedIn",
    href: "#",
    icon: <LinkedinOutlined />,
  },
  {
    label: "Email",
    href: "/contact",
    icon: <MailOutlined />,
  },
];

export function ClientFooter() {
  const [email, setEmail] = React.useState("");

  return (
    <footer
      className="
        relative overflow-hidden
        bg-gradient-to-br
        from-emerald-800
        via-emerald-950
        to-[#011c15]
        text-white
      "
    >
      {/* Background Glow */}
      <div
        className="
          pointer-events-none absolute
          -left-40 -top-40
          h-[500px] w-[500px]
          rounded-full bg-emerald-400/15
          blur-[130px]
        "
      />

      <div
        className="
          pointer-events-none absolute
          -bottom-48 -right-40
          h-[500px] w-[500px]
          rounded-full bg-green-500/10
          blur-[150px]
        "
      />

      {/* Background Grid */}
      <div
        className="
          pointer-events-none absolute inset-0
          opacity-[0.04]
        "
        style={{
          backgroundImage: `
            linear-gradient(to right, #ffffff 1px, transparent 1px),
            linear-gradient(to bottom, #ffffff 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top Gradient Line */}
      <div
        className="
          absolute inset-x-0 top-0 h-px
          bg-gradient-to-r
          from-transparent
          via-emerald-400
          to-transparent
        "
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 pt-14 lg:px-8 lg:pt-20">
        {/* Newsletter Section */}
        <div
          className="
            mb-16 flex flex-col
            items-start justify-between gap-6
            rounded-3xl border border-white/10
            bg-white/[0.06] p-6
            backdrop-blur-xl
            lg:flex-row lg:items-center lg:p-8
          "
        >
          <div className="flex items-start gap-4">
            <div
              className="
                hidden h-14 w-14 shrink-0
                items-center justify-center
                rounded-2xl border border-emerald-300/20
                bg-emerald-400/10
                text-2xl text-emerald-300
                sm:flex
              "
            >
              <MailOutlined />
            </div>

            <div>
              <h3 className="mb-2 text-xl font-bold text-white sm:text-2xl">
                Tetap terhubung dengan Zelvira
              </h3>

              <p className="max-w-lg text-sm leading-relaxed text-emerald-100/65">
                Dapatkan informasi terbaru, pembaruan fitur API, dan tips
                otomatisasi untuk mengembangkan bisnis Anda.
              </p>
            </div>
          </div>

          {/* Newsletter Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // TODO: Integrasikan dengan API newsletter.
            }}
            className="
              flex w-full flex-col gap-3
              sm:flex-row lg:w-auto
            "
          >
            <div
              className="
                flex min-w-0 flex-1 items-center gap-3
                rounded-xl border border-white/15
                bg-black/15 px-4
                transition-all
                focus-within:border-emerald-400
                focus-within:ring-2
                focus-within:ring-emerald-400/10
                lg:w-64
              "
            >
              <MailOutlined className="text-emerald-200/50" />

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Alamat email Anda"
                className="
                  h-12 w-full bg-transparent
                  text-sm text-white outline-none
                  placeholder:text-emerald-100/40
                "
              />
            </div>

            <button
              type="submit"
              className="
                flex h-12 items-center justify-center gap-2
                rounded-xl bg-gradient-to-r
                from-emerald-400 to-green-400
                px-6 text-sm font-bold text-emerald-950
                shadow-lg shadow-emerald-500/10
                transition-all duration-300
                hover:from-emerald-300 hover:to-green-300
                active:scale-95
              "
            >
              Subscribe
              <ArrowRightOutlined />
            </button>
          </form>
        </div>

        {/* Main Footer */}
        <div
          className="
            grid grid-cols-2 gap-x-6 gap-y-12
            pb-14 md:grid-cols-3
            lg:grid-cols-5 lg:gap-12
          "
        >
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <Link
              href="/"
              className="
                mb-5 inline-flex items-center
                bg-transparent select-none
                [-webkit-tap-highlight-color:transparent]
              "
            >
              <img
                src="/logoappstrans.png"
                alt="Zelvira Logo"
                draggable={false}
                className="
                  h-16 w-auto object-contain
                  select-none pointer-events-none
                "
              />
            </Link>

            <div
              className="
                mb-5 inline-flex items-center gap-2
                rounded-full border border-emerald-400/20
                bg-emerald-400/10 px-3 py-1.5
              "
            >
              <GlobalOutlined className="text-emerald-300" />

              <span className="text-[10px] font-semibold tracking-widest text-emerald-200">
                WHATSAPP GATEWAY
              </span>
            </div>

            <p className="mb-7 max-w-sm text-sm leading-7 text-emerald-100/65">
              Infrastruktur API WhatsApp Gateway untuk kebutuhan bisnis modern.
              Bangun komunikasi yang lebih cepat, aman, terintegrasi, dan
              otomatis dalam satu platform.
            </p>

            {/* Social Media */}
            <div className="flex flex-wrap items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="
        flex h-11 w-11 items-center justify-center
        rounded-xl border border-white/20
        bg-white/10
        text-lg !text-white
        transition-all duration-300
        hover:-translate-y-1
        hover:bg-white/20
        hover:!text-white
        [-webkit-tap-highlight-color:transparent]
      "
                >
                  <span className="flex items-center justify-center !text-white">
                    {social.icon}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Footer Navigation */}
          {footerMenus.map((menu) => (
            <div key={menu.title}>
              <h4 className="mb-6 text-sm font-bold text-white">
                {menu.title}
              </h4>

              <ul className="space-y-4">
                {menu.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="
              inline-flex items-center gap-2
              text-sm !text-white
              transition-all duration-300
              hover:translate-x-1
              hover:!text-emerald-300
            "
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Support Section */}
        <div
          className="
            mb-8 flex flex-col items-start
            justify-between gap-5
            rounded-2xl border border-white/10
            bg-white/[0.04] px-6 py-5
            sm:flex-row sm:items-center
          "
        >
          <div className="flex items-center gap-4">
            <div
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-xl bg-emerald-400/10
                text-xl text-emerald-300
              "
            >
              <CustomerServiceOutlined />
            </div>

            <div>
              <h5 className="text-sm font-semibold text-white">
                Butuh bantuan?
              </h5>

              <p className="mt-1 text-xs leading-relaxed text-emerald-100/60">
                Tim kami siap membantu kebutuhan integrasi bisnis Anda.
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            className="
    inline-flex items-center gap-2
    rounded-xl border border-white/30
    bg-white/10 px-5 py-3
    text-xs font-semibold !text-white
    transition-all duration-300
    hover:bg-white/20
    hover:!text-white
  "
          >
            Hubungi Kami
            <ArrowRightOutlined className="!text-white" />
          </Link>
        </div>

        {/* Footer Bottom */}
        <div
          className="
            flex flex-col items-center
            justify-between gap-5
            border-t border-white/10 py-7
            md:flex-row
          "
        >
          <div className="text-center md:text-left">
            <p className="text-xs font-medium leading-relaxed text-emerald-100/60">
              © {new Date().getFullYear()} PT. ZELVIRA GLOBAL INDONESIA.
            </p>

            <p className="mt-1 text-[11px] text-emerald-100/40">
              All rights reserved.
            </p>
          </div>

          <div
            className="
              flex flex-wrap items-center
              justify-center gap-x-6 gap-y-3
            "
          >
            <Link
              href="/terms"
              className="text-xs !text-white transition-colors hover:!text-white"
            >
              Syarat & Ketentuan
            </Link>

            <Link
              href="/privacy"
              className="text-xs !text-white transition-colors hover:!text-white"
            >
              Kebijakan Privasi
            </Link>

            <Link
              href="/status"
              className="
    flex items-center gap-2
    rounded-full border border-white/20
    bg-white/10 px-3 py-1.5
    text-xs font-medium !text-white
    transition-colors
    hover:bg-white/20 hover:!text-white
  "
            >
              <span className="h-2 w-2 rounded-full bg-white" />
              Status Layanan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
