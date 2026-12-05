"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckSquare,
  LayoutDashboard,
  X,
} from "lucide-react";

interface SidebarProps {
  variant?: "desktop" | "mobile";
  isOpen?: boolean;
  onClose?: () => void;
}

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Tasks",
    href: "/tasks",
    icon: CheckSquare,
  },
];

export default function Sidebar({
  variant = "desktop",
  isOpen = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  const isMobile = variant === "mobile";

  if (isMobile && !isOpen) {
    return null;
  }

  return (
    <>
      {isMobile && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 md:hidden"
        />
      )}

      <aside
        className={
          isMobile
            ? "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white shadow-xl md:hidden"
            : "hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex"
        }
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-6">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="text-2xl font-bold tracking-tight text-blue-600"
          >
            TaskFlow
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              (item.href === "/tasks" &&
                pathname.startsWith("/tasks/"));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 px-6 py-4">
          <p className="text-xs text-slate-400">
            TaskFlow
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Manage your work efficiently.
          </p>
        </div>
      </aside>
    </>
  );
}