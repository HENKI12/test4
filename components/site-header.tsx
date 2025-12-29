"use client"

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function SiteHeader() {
  return (
    <header className="flex h-14 items-center border-b border-gray-300 bg-white text-gray-900 shadow-sm dark:border-gray-700 dark:bg-black dark:text-gray-100">
      <div className="flex w-full items-center justify-between px-4 lg:px-6">
        {/* Kiri: Hanya Sidebar Trigger */}
        <div className="flex items-center">
          <SidebarTrigger className="text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md p-1.5" />
        </div>

        {/* Kanan: Judul "Menu Utama" */}
        <div className="flex items-center">
          <h1 className="text-lg font-semibold">Menu Utama</h1>
        </div>
      </div>
    </header>
  )
}