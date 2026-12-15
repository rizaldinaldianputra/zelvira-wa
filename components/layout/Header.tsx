"use client";

import React, { useState, useEffect } from "react";
import { Layout, Button, Dropdown, Avatar, Breadcrumb, Badge } from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  HomeOutlined,
  MenuOutlined,
  SunOutlined,
  MoonOutlined,
  BellOutlined,
} from "@ant-design/icons";
import { useUiStore } from "../../store/ui.store";
import { useAuthStore } from "../../store/auth.store";
import { useChatStore } from "../../store/chat.store";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";

const { Header: AntHeader } = Layout;

export function Header() {
  const { sidebarCollapsed, toggleSidebar, toggleMobileMenu } = useUiStore();
  const { user, logout } = useAuthStore();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const totalUnread = useChatStore((s) => s.totalUnread);
  const unreadMessages = useChatStore((s) => s.unreadMessages);
  const markAsRead = useChatStore((s) => s.markAsRead);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  const handleToggle = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      toggleMobileMenu();
    } else {
      toggleSidebar();
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const userMenuItems = [
    {
      key: "profile",
      label: <span className="font-semibold">{user?.username || "ADMIN"}</span>,
      disabled: true,
    },
    { type: "divider" as const },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Log out",
      onClick: handleLogout,
      danger: true,
    },
  ];

  const notificationItems: any[] = Object.entries(unreadMessages).map(([phone, msgs]) => {
    const lastMsg = msgs[msgs.length - 1];
    return {
      key: phone,
      label: (
        <div
          className="flex flex-col gap-1 min-w-[200px] max-w-[300px] py-1"
          onClick={() => {
            markAsRead(phone);
            router.push("/contacts");
          }}
        >
          <span className="font-bold text-sm">{phone.replace("@c.us", "")}</span>
          <span className="text-xs text-gray-500 truncate">{lastMsg?.text || "Image/Media"}</span>
        </div>
      ),
    };
  });

  if (notificationItems.length === 0) {
    notificationItems.push({
      key: "empty",
      label: <div className="text-center text-gray-400 py-4">No new messages</div>,
    });
  } else {
    // Add divider and "Mark all as read" button
    notificationItems.push({ type: "divider" as any });
    notificationItems.push({
      key: "mark-all-read",
      label: (
        <div
          className="text-center text-indigo-600 dark:text-indigo-400 font-semibold py-1 w-full"
          onClick={(e) => {
            e.stopPropagation();
            useChatStore.getState().clearAll();
          }}
        >
          Mark all as read
        </div>
      ),
    });
  }

  // Generate breadcrumb items from pathname
  const pathSnippets = pathname.split("/").filter((i) => i);
  const breadcrumbItems = [
    {
      title: <HomeOutlined className="text-slate-400 dark:text-slate-500" />,
      key: "home",
    },
    ...pathSnippets.map((snippet, index) => {
      const url = `/${pathSnippets.slice(0, index + 1).join("/")}`;
      const title = snippet.charAt(0).toUpperCase() + snippet.slice(1).replace("-", " ");
      return {
        title: <span className="text-slate-650 dark:text-slate-300 font-medium">{title}</span>,
        key: url,
      };
    }),
  ];

  return (
    <AntHeader
      style={{ padding: 10 }}
      className="!bg-white dark:!bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 flex items-center justify-between shadow-sm sticky top-0 z-10 w-full transition-colors duration-300 h-16"
    >
      <div className="flex items-center gap-4">
        {/* Toggle Button for Desktop / Mobile */}
        <Button
          type="text"
          icon={
            sidebarCollapsed ? (
              <MenuUnfoldOutlined className="text-slate-600 dark:text-slate-300" />
            ) : (
              <MenuFoldOutlined className="text-slate-600 dark:text-slate-300" />
            )
          }
          onClick={handleToggle}
          className="text-lg w-10 h-10 hover:bg-slate-100 dark:hover:bg-slate-800 !hidden md:!flex items-center justify-center rounded-xl"
        />
        <Button
          type="text"
          icon={<MenuOutlined className="text-slate-600 dark:text-slate-300" />}
          onClick={handleToggle}
          className="text-lg w-10 h-10 hover:bg-slate-100 dark:hover:bg-slate-800 !flex md:!hidden items-center justify-center rounded-xl"
        />
        <Breadcrumb
          items={breadcrumbItems}
          className="hidden sm:block"
          separator={<span className="text-slate-300 dark:text-slate-700">/</span>}
        />
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle Button */}

        {/* Notification Bell — Chat Unread Count */}
        <Dropdown
          menu={{ items: notificationItems }}
          placement="bottomRight"
          arrow
          trigger={["click"]}
          onOpenChange={(open) => {
            if (open && totalUnread > 0) {
              useChatStore.getState().clearAll();
            }
          }}
        >
          <Button
            type="text"
            className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl relative"
            icon={
              <Badge count={totalUnread} overflowCount={99} size="small">
                <BellOutlined
                  className={`text-lg ${totalUnread > 0 ? "text-emerald-500" : "text-slate-500 dark:text-slate-400"}`}
                />
              </Badge>
            }
          />
        </Dropdown>

        {/* User Profile Dropdown */}
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
          <div className="cursor-pointer flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 transition-colors">
            <Avatar size="small" className="bg-indigo-600 text-white font-bold">
              {user?.username ? user.username.charAt(0).toUpperCase() : "A"}
            </Avatar>
            <div className="hidden sm:flex flex-col items-start leading-none">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {user?.username || "ADMIN"}
              </span>
            </div>
          </div>
        </Dropdown>
      </div>
    </AntHeader>
  );
}
