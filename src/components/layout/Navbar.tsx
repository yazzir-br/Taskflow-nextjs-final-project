"use client";

import { useState } from "react";
import { Menu } from "lucide-react";

import Sidebar from "./Sidebar";
import UserProfile from "./UserProfile";

interface NavbarProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export default function Navbar({ user }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] =
    useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setIsMobileMenuOpen((prev) => !prev)
            }
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
          >
            <Menu size={22} />
          </button>

          <span className="text-lg font-bold text-blue-600 md:hidden">
            TaskFlow
          </span>

          <p className="hidden text-sm font-medium text-slate-500 md:block">
            Workspace
          </p>
        </div>

        <UserProfile
          name={user.name}
          email={user.email}
        />
      </header>

      <Sidebar
        variant="mobile"
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}