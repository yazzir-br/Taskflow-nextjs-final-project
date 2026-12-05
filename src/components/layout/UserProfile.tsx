"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";

interface UserProfileProps {
  name?: string | null;
  email?: string | null;
}

export default function UserProfile({
  name,
  email,
}: UserProfileProps) {
  const [isOpen, setIsOpen] = useState(false);

  const displayName = name || "User";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Open user menu"
        className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-slate-100"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
          {initials}
        </div>

        <div className="hidden text-left sm:block">
          <p className="max-w-36 truncate text-sm font-semibold text-slate-900">
            {displayName}
          </p>
          <p className="max-w-36 truncate text-xs text-slate-500">
            {email || "No email"}
          </p>
        </div>

        <ChevronDown
          size={16}
          className={`hidden text-slate-500 transition sm:block ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          <div className="border-b border-slate-100 px-3 py-3">
            <p className="truncate text-sm font-semibold text-slate-900">
              {displayName}
            </p>
            <p className="truncate text-xs text-slate-500">
              {email || "No email"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <UserRound size={17} />
            Account
          </button>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}