"use client";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Building2, LogOut, LayoutDashboard } from "lucide-react";

export default function AdminNav({ user }: { user: any }) {
  return (
    <nav className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <div className="flex items-center gap-6">
          <Link href="/businesses" className="flex items-center gap-2 font-bold text-gray-900">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span>LocalBiz</span>
          </Link>
          <Link href="/businesses" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition">
            <LayoutDashboard className="w-4 h-4" />
            Businesses
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500 hidden sm:block">{user?.email}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 transition"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
