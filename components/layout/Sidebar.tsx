"use client";

import React from "react";
import { Layout, Menu, MenuProps, Badge, ConfigProvider } from "antd";
import {
  DashboardOutlined,
  ContactsOutlined,
  TeamOutlined,
  NotificationOutlined,
  ScheduleOutlined,
  HistoryOutlined,
  SettingOutlined,
  MessageOutlined,
  MobileOutlined,
  CrownOutlined,
  WhatsAppOutlined,
  RobotOutlined,
  ShopOutlined,
  RocketOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { usePathname, useRouter } from "next/navigation";
import { useUiStore } from "../../store/ui.store";
import { useChatStore } from "../../store/chat.store";
import { useAuthStore } from "../../store/auth.store";
import Link from "next/link";

const Sider = Layout.Sider;

type MenuItem = Required<MenuProps>["items"][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
  } as MenuItem;
}

export function SidebarContent({
  collapsed,
  onClose,
}: {
  collapsed?: boolean;
  onClose?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const totalUnread = useChatStore((s) => s.totalUnread);
  const user = useAuthStore((s) => s.user);
  const isSuperAdmin = user?.role === "ROLE_SUPER_ADMIN";

  const accessible = (user?.accessibleMenus || []).map((m: string) =>
    m.toLowerCase().replace(/^\//, ""),
  );
  const hasAllAccess = isSuperAdmin || accessible.includes("all") || accessible.includes("*");

  const allMenuItems: { key: string; item: MenuItem }[] = [
    {
      key: "dashboard",
      item: getItem("Dashboard", "/dashboard", <DashboardOutlined className="!text-lg" />),
    },
    {
      key: "contacts",
      item: getItem(
        <span className="flex items-center justify-between w-full">
          <span>Contacts</span>
          {!collapsed && totalUnread > 0 && (
            <Badge count={totalUnread} overflowCount={99} size="small" className="ml-2" />
          )}
        </span>,
        "/contacts",
        <Badge count={collapsed ? totalUnread : 0} overflowCount={99} size="small" offset={[6, 0]}>
          <ContactsOutlined className="!text-lg" />
        </Badge>,
      ),
    },
    {
      key: "groups",
      item: getItem("Groups", "/groups", <TeamOutlined className="!text-lg" />),
    },
    {
      key: "products",
      item: getItem("Products", "/products", <ShopOutlined className="!text-lg" />),
    },
    {
      key: "autoresponder",
      item: getItem("Auto-Responder", "/autoresponder", <MessageOutlined className="!text-lg" />),
    },
    {
      key: "ai-assistant",
      item: getItem("AI Assistant", "/ai-assistant", <RobotOutlined className="!text-lg" />),
    },
    {
      key: "campaigns",
      item: getItem("Campaigns", "/campaigns", <NotificationOutlined className="!text-lg" />),
    },
    {
      key: "schedule",
      item: getItem("Schedule", "/schedule", <ScheduleOutlined className="!text-lg" />),
    },
    {
      key: "devices",
      item: getItem("Devices", "/devices", <MobileOutlined className="!text-lg" />),
    },
    {
      key: "logs",
      item: getItem("Delivery Logs", "/logs", <HistoryOutlined className="!text-lg" />),
    },
    ...(isSuperAdmin
      ? [
          {
            key: "tiers",
            item: getItem("Tier Management", "/tiers", <CrownOutlined className="!text-lg" />),
          },
          {
            key: "terms-editor",
            item: getItem("Syarat & Ketentuan", "/terms-editor", <FileTextOutlined className="!text-lg" />),
          },
        ]
      : []),
    {
      key: "upgrade",
      item: getItem("Upgrade Paket", "/upgrade", <RocketOutlined className="!text-lg" />),
    },
    {
      key: "settings",
      item: getItem("Settings", "/settings", <SettingOutlined className="!text-lg" />),
    },
  ];

  const items: MenuItem[] = allMenuItems
    .filter(({ key }) => {
      if (hasAllAccess) return true;
      if (key === "dashboard" || key === "upgrade") return true;
      return accessible.includes(key);
    })
    .map(({ item }) => item);

  const handleMenuClick = ({ key }: { key: string }) => {
    router.push(key);
    if (onClose) {
      onClose();
    }
  };

  return (
    <div
      className="
    relative flex h-full flex-col overflow-hidden
    border-r border-emerald-100
    bg-white dark:border-slate-800 dark:bg-slate-900
    transition-all duration-300
  "
    >
      {/* Logo Header */}
      <div
        className="
      relative flex h-24 shrink-0 items-center justify-center
      border-b border-emerald-100/70
      bg-white px-3
      transition-all duration-300
      dark:border-slate-800
    "
      >
        <Link
          href="/"
          className="
        flex h-full w-full items-center justify-center
        select-none bg-transparent
        [-webkit-tap-highlight-color:transparent]
      "
        >
          {collapsed ? (
            <img
              src="/logoappstrans.png"
              alt="Zelvira Logo"
              draggable={false}
              className="
            h-16 w-16 object-contain
            select-none pointer-events-none
            transition-all duration-300
          "
            />
          ) : (
            <img
              src="/logotext.jpeg"
              alt="Zelvira Logo"
              draggable={false}
              className="
            h-20 w-full max-w-[220px]
            object-contain select-none pointer-events-none
            transition-all duration-300
          "
            />
          )}
        </Link>

        {/* Gradient Accent */}
        <div
          className="
        absolute inset-x-0 bottom-0 h-[2px]
        bg-gradient-to-r
        from-transparent via-emerald-500 to-transparent
      "
        />
      </div>

      {/* Navigation */}
      <div
        className="
      custom-scrollbar flex-1 overflow-y-auto overflow-x-hidden
      px-2 pb-6 pt-5
      bg-gradient-to-b
      from-emerald-50/40 via-white to-white
      dark:from-slate-900 dark:via-slate-900 dark:to-slate-900
      transition-colors duration-300
    "
      >
        {!collapsed && (
          <div className="mb-3 px-4">
            <span
              className="
            text-[10px] font-bold uppercase
            tracking-[0.18em]
            text-slate-400 dark:text-slate-500
          "
            >
              Menu Utama
            </span>
          </div>
        )}

        <ConfigProvider
          theme={{
            token: {
              colorPrimary: "#059669",
              borderRadius: 10,
              fontSize: 13,
            },
            components: {
              Menu: {
                itemHeight: 44,
                itemMarginBlock: 5,
                itemMarginInline: 4,
                itemBorderRadius: 10,
                itemBg: "transparent",
                subMenuItemBg: "transparent",
                itemSelectedBg: "#059669",
                itemSelectedColor: "#ffffff",
                itemHoverBg: "rgba(16, 185, 129, 0.08)",
                itemHoverColor: "#059669",
                iconSize: 17,
                collapsedIconSize: 20,
                activeBarWidth: 0,
              },
            },
          }}
        >
          <Menu
            mode="inline"
            inlineCollapsed={collapsed}
            selectedKeys={[pathname]}
            onClick={handleMenuClick}
            items={items}
            className="
          !border-none !bg-transparent
          font-sans font-medium
          [&_.ant-menu-item]:!text-slate-600
          dark:[&_.ant-menu-item]:!text-slate-300

          [&_.ant-menu-submenu-title]:!text-slate-600
          dark:[&_.ant-menu-submenu-title]:!text-slate-300

          [&_.ant-menu-item-selected]:!bg-gradient-to-r
          [&_.ant-menu-item-selected]:!from-emerald-600
          [&_.ant-menu-item-selected]:!to-emerald-500
          [&_.ant-menu-item-selected]:!text-white
          [&_.ant-menu-item-selected]:!font-semibold
          [&_.ant-menu-item-selected]:shadow-md
          [&_.ant-menu-item-selected]:shadow-emerald-500/20

          [&_.ant-menu-item-selected_.anticon]:!text-white
          [&_.ant-menu-item-selected_a]:!text-white

          [&_.ant-menu-item:not(.ant-menu-item-selected):hover]:!text-emerald-600
          [&_.ant-menu-item:not(.ant-menu-item-selected):hover]:!bg-emerald-50

          dark:[&_.ant-menu-item:not(.ant-menu-item-selected):hover]:!bg-emerald-500/10
          dark:[&_.ant-menu-item:not(.ant-menu-item-selected):hover]:!text-emerald-400

          [&_.ant-menu-submenu-selected>.ant-menu-submenu-title]:!text-emerald-500
          [&_.ant-menu-sub]:!bg-transparent
          [&_.ant-menu-item]:transition-all
          [&_.ant-menu-item]:duration-200
        "
          />
        </ConfigProvider>
      </div>

      {/* Sidebar Footer */}
      <div
        className="
      shrink-0 border-t border-emerald-100/70
      bg-white p-3
      dark:border-slate-800 dark:bg-slate-900
      transition-all duration-300
    "
      >
        {!collapsed ? (
          <div
            className="
          rounded-xl border border-emerald-100
          bg-gradient-to-br from-emerald-50 to-green-50
          px-3 py-4 text-center
          dark:border-emerald-500/10
          dark:from-emerald-500/5 dark:to-emerald-500/10
        "
          >
            <p
              className="
            text-xs font-bold text-emerald-700
            dark:text-emerald-400
          "
            >
              Zelvira WhatsApp Gateway
            </p>

            <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} Zelvira Global Indonesia
            </p>

            <p className="mt-0.5 text-[9px] text-slate-400 dark:text-slate-500">
              All rights reserved.
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-center py-2">
            <span
              className="
            text-[10px] font-semibold
            text-emerald-600 dark:text-emerald-400
          "
            >
              © {new Date().getFullYear()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar() {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (isMobile) return null;

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      theme="light"
      style={{ background: "transparent" }}
      className="hidden md:block shadow-xl border-r border-slate-100 dark:border-slate-800 relative z-20 bg-white dark:bg-slate-900 transition-colors duration-300"
      width={250}
    >
      <SidebarContent collapsed={collapsed} />
    </Sider>
  );
}
