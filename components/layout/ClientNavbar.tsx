"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { useTheme } from "next-themes";

export function ClientNavbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <nav className="fixed w-full z-50 top-0 bg-white/95 dark:bg-[#030712]/85 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-3 bg-transparent select-none active:bg-transparent focus:bg-transparent [-webkit-tap-highlight-color:transparent] shrink-0"
        >
          <img
            src="/logoappstrans.png"
            alt="Zelvira Logo"
            draggable={false}
            className="h-10 sm:h-14 w-auto object-contain select-none pointer-events-none"
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="p-2 sm:p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors duration-300 flex items-center justify-center"
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <SunOutlined className="text-lg text-yellow-400" />
            ) : (
              <MoonOutlined className="text-lg text-emerald-600" />
            )}
          </button>
          <Link href="/login">
            <Button className="font-bold text-xs sm:text-sm h-9 sm:h-10 px-3 sm:px-5 rounded-xl border-slate-300 dark:border-white/15 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:!text-emerald-600 hover:!border-emerald-500 dark:hover:!text-emerald-400">
              Login
            </Button>
          </Link>
          <Link href="/register">
            <button className="bg-gradient-to-r from-emerald-600 to-green-500 dark:from-emerald-500 dark:to-teal-500 hover:opacity-90 text-white font-bold text-xs sm:text-sm h-9 sm:h-10 px-3.5 sm:px-6 rounded-xl shadow-lg shadow-emerald-500/30 dark:shadow-emerald-500/20 transition-all">
              Register
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
