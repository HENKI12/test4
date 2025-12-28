"use client";

import { useEffect, useState } from "react";
import {
  IconUser,
  IconUserCheck,
  IconShoppingCart,
  IconBoxSeam,
  IconTags,

} from "@tabler/icons-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { fetchDashboardCounts } from "@/lib/api";

interface EcommerceCounts {
  users: number;
  customers: number;
  barangs: number;
  orders: number;
  categories: number;
  order_items: number;
  total_pendapatan: number;
}

export function SectionCards() {
  const [counts, setCounts] = useState<EcommerceCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardCounts()
      .then((data) => {
        setCounts(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Gagal mengambil data:", err);
        setError("Gagal mengambil data dari server.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading)
    return <p className="text-center text-[#800000]">Memuat data...</p>;

  if (error || !counts)
    return (
      <p className="text-center text-red-500">
        {error ?? "Data tidak tersedia."}
      </p>
    );

  const cardData = [
    {
      title: "Pengguna",
      value: counts.users,
      icon: IconUser,
    },
    {
      title: "Customer",
      value: counts.customers,
      icon: IconUserCheck,
    },
    {
      title: "Order",
      value: counts.orders,
      icon: IconShoppingCart,
    },
    {
      title: "Kategori",
      value: counts.categories,
      icon: IconTags,
    },
    {
      title: "Produk",
      value: counts.barangs,
      icon: IconBoxSeam,
    },
    {
      title: "Item Order",
      value: counts.order_items,
      icon: IconShoppingCart,
    },

  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cardData.map((item, index) => {
        const Icon = item.icon;
        return (
          <Card
            key={index}
            className="bg-white border border-gray-200 rounded-xl shadow hover:shadow-lg transition p-4"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {item.title}
              </CardTitle>
              <div className="bg-[#800000] text-white p-2 rounded-full shadow-md">
                <Icon size={20} />
              </div>
            </CardHeader>
            <CardDescription className="text-2xl font-bold text-gray-900 mt-2">
              {item.value}
            </CardDescription>
          </Card>
        );
      })}
    </div>
  );
}
