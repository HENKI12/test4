'use client'

import { AppSidebar } from "@/components/app-sidebar"
import OrderItemList from "@/components/CategoriesList" // pastikan nama komponen benar
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

export default function OrderItemPage() {
  return (
    <SidebarProvider
      style={{
        "--sidebar-width": "calc(var(--spacing) * 72)",
        "--header-height": "calc(var(--spacing) * 12)",
      } as React.CSSProperties}
    >
      <AppSidebar variant="inset" />

      <SidebarInset>
        <SiteHeader />

        {/* Background dari file lokal kamu */}
        <div 
          className="flex flex-1 flex-col relative min-h-screen"
          style={{
            backgroundImage: "url('/images/bg.png')",  // ← GANTI SESUAI NAMA FILE KAMU
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundAttachment: "fixed", // opsional: agar background tetap saat scroll
          }}
        >
          {/* Overlay gelap agar teks tetap terbaca */}
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60" />

          {/* Konten utama */}
          <div className="relative z-10 flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-6 md:gap-6 md:py-8 px-4 lg:px-6">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white drop-shadow-md">
                  Daftar Kategori
                </h1>
                <p className="text-gray-200 text-base max-w-2xl">
                  Berikut adalah daftar order item yang diambil dari API Laravel.
                </p>

                {/* Card konten dengan background semi-transparan */}
                <div className="border border-gray-200/50 rounded-xl p-6 bg-white/95 dark:bg-gray-900/90 backdrop-blur-md shadow-xl">
                  <OrderItemList />
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}