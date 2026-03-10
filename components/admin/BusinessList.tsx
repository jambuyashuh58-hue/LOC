"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Globe, Edit, Trash2, Copy, Eye, CheckCircle, XCircle, Plus } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const CATEGORIES = ["", "restaurant", "salon", "clinic", "retail", "services", "other"];
const CATEGORY_LABELS: Record<string, string> = {
  restaurant: "Restaurant", salon: "Salon", clinic: "Clinic",
  retail: "Retail", services: "Services", other: "Other",
};

export default function BusinessList() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");

  const fetchBusinesses = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    const res = await fetch(`/api/businesses?${params}`);
    const data = await res.json();
    setBusinesses(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchBusinesses(); }, [q, category]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/businesses/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "Business deleted" });
      fetchBusinesses();
    }
  };

  const copyUrl = (slug: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/b/${slug}`);
    toast({ title: "URL copied!", description: `/b/${slug}` });
  };

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or city..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          <option value="">All Categories</option>
          {CATEGORIES.filter(Boolean).map((c) => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/2 mb-4" />
              <div className="h-3 bg-gray-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : businesses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-1">No businesses yet</h3>
          <p className="text-gray-400 text-sm mb-4">Create your first business website</p>
          <Link href="/businesses/new" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
            <Plus className="w-4 h-4" /> Create Business
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {businesses.map((b) => (
            <div key={b.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition group">
              {b.cover_image_url && (
                <img src={b.cover_image_url} alt="" className="w-full h-32 object-cover" />
              )}
              <div className="p-5">
                <div className="flex items-start justify-between mb-1">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{b.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{b.type} · {b.city}</p>
                  </div>
                  {b.logo_url && (
                    <img src={b.logo_url} alt="" className="w-10 h-10 rounded-full object-cover ml-2 flex-shrink-0" />
                  )}
                </div>

                <div className="flex items-center gap-2 mt-3 mb-4">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    b.published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                  }`}>
                    {b.published ? <><CheckCircle className="w-3 h-3" /> Published</> : <><XCircle className="w-3 h-3" /> Draft</>}
                  </span>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                    {CATEGORY_LABELS[b.category] ?? b.category}
                  </span>
                  <span className="text-xs text-gray-400 ml-auto">{b.products?.length ?? 0} products</span>
                </div>

                <div className="flex items-center gap-1">
                  <Link href={`/businesses/${b.id}`} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </Link>
                  <a href={`/b/${b.slug}`} target="_blank" rel="noopener" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 rounded-lg transition">
                    <Eye className="w-3.5 h-3.5" /> View
                  </a>
                  <button onClick={() => copyUrl(b.slug)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 rounded-lg transition">
                    <Copy className="w-3.5 h-3.5" /> URL
                  </button>
                  <button onClick={() => handleDelete(b.id, b.name)} className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 rounded-lg transition">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
