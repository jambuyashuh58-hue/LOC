"use client";
import { useState } from "react";
import BusinessForm from "./BusinessForm";
import ProductsTab from "./ProductsTab";
import { Package } from "lucide-react";

interface Props {
  business: any;
}

export default function BusinessEditPage({ business }: Props) {
  const [view, setView] = useState<"settings" | "products">("settings");

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{business.name}</h1>
          <p className="text-gray-500 text-sm">{business.type} · {business.city}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setView("settings")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${view === "settings" ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}
          >
            Settings
          </button>
          <button
            onClick={() => setView("products")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${view === "products" ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}
          >
            <Package className="w-4 h-4" />
            Products ({business.products?.length ?? 0})
          </button>
        </div>
      </div>

      {view === "settings" ? (
        <BusinessForm business={business} />
      ) : (
        <ProductsTab business={business} />
      )}
    </div>
  );
}
