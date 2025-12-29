"use client";

import { useEffect, useState } from "react";
import {
  IconUser,
  IconUserCheck,
  IconShoppingCart,
  IconBoxSeam,
  IconTags,
  IconReceipt,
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

  useEffect(() => {
    fetchDashboardCounts()
      .then((data) => setCounts(data))
      .catch((err) => console.error("Gagal mengambil data:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-white">
        <p className="animate-pulse font-bold text-gray-900">Memuat data statistik...</p>
      </div>
    );

  const cardData = [
    { title: "Pengguna", value: counts?.users ?? 0, icon: IconUser, color: "bg-blue-500" },
    { title: "Customer", value: counts?.customers ?? 0, icon: IconUserCheck, color: "bg-green-500" },
    { title: "Order", value: counts?.orders ?? 0, icon: IconShoppingCart, color: "bg-amber-500" },
    { title: "Kategori", value: counts?.categories ?? 0, icon: IconTags, color: "bg-purple-500" },
    { title: "Produk", value: counts?.barangs ?? 0, icon: IconBoxSeam, color: "bg-rose-500" },
    { title: "Item Order", value: counts?.order_items ?? 0, icon: IconReceipt, color: "bg-indigo-500" },
  ];

  return (
    <div 
      className="relative w-full p-4 sm:p-8 min-h-screen bg-fixed bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: "url('/images/bg.png')" }}
    >
      {/* Overlay Gelap Tipis agar teks putih menonjol di atas motif bg.png */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* BAGIAN JUDUL YANG DIPUTIHKAN */}
        <div className="mb-10 text-left">
          <h1 className="text-4xl font-extrabold text-white tracking-tight uppercase drop-shadow-md">
            Menu Utama
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cardData.map((item, index) => {
            const Icon = item.icon;
            return (
              <Card
                key={index}
                className="group relative overflow-hidden bg-white/95 backdrop-blur-md border border-gray-200 rounded-[2.5rem] shadow-2xl hover:-translate-y-2 transition-all duration-500 p-2"
              >
                <div className={`absolute left-0 top-0 bottom-0 w-2.5 ${item.color} z-20`} />
                
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 px-8 pt-8">
                  <CardTitle className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">
                    {item.title}
                  </CardTitle>
                  
                  {/* Kotak Putih Ikon Hitam sesuai Gambar */}
                  <div className="bg-white p-3 rounded-2xl shadow-xl border border-gray-100 group-hover:scale-110 transition-transform duration-300 z-20">
                    <Icon size={24} className="text-black" stroke={2.5} />
                  </div>
                </CardHeader>

                <div className="px-8 py-8 pt-2">
                  <CardDescription className="text-6xl font-black text-gray-900 tracking-tighter z-20 relative">
                    {(item.value ?? 0).toLocaleString()}
                  </CardDescription>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Update Otomatis
                    </span>
                  </div>
                </div>

                <Icon 
                  size={180} 
                  className="absolute -right-12 -bottom-12 text-black opacity-[0.05] group-hover:opacity-[0.1] group-hover:rotate-6 transition-all duration-700 pointer-events-none z-0" 
                />
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}