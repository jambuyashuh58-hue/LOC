import BusinessList from "@/components/admin/BusinessList";
import Link from "next/link";
import { Plus } from "lucide-react";

export const metadata = { title: "Businesses | LocalBiz Builder" };

export default function BusinessesPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Businesses</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all your local business websites</p>
        </div>
        <Link
          href="/businesses/new"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition"
        >
          <Plus className="w-4 h-4" />
          New Business
        </Link>
      </div>
      <BusinessList />
    </div>
  );
}
