"use client"

import * as React from "react"
import {
  IconUser,
  IconShoppingCart,
  IconCategory,
  IconPackage,
  IconReceipt,
  IconBuildingStore,
  IconShoe,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const data = {
  navMain: [
    { title: "Customer", url: "/dashboard-full/customer", icon: IconUser },
    { title: "Order", url: "/dashboard-full/order", icon: IconShoppingCart },
    { title: "Category", url: "/dashboard-full/categories", icon: IconCategory },
    { title: "Product", url: "/dashboard-full/products", icon: IconPackage },
    { title: "Order Items", url: "/dashboard-full/order-items", icon: IconReceipt },
  ],
  navSecondary: [],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar
      collapsible="offcanvas"
      {...props}
      className="bg-white text-gray-900 dark:bg-black dark:text-gray-100 border-r border-gray-300 dark:border-gray-700"
    >
      {/* HEADER: SEPAKAT SHOES */}
      <SidebarHeader className="border-b border-gray-300 dark:border-gray-700">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="hover:bg-gray-100 dark:hover:bg-gray-900 h-auto py-4">
              <a href="/dashboard-full" className="flex items-center justify-between w-full px-3">
                <div className="flex items-center gap-3">
                  <IconBuildingStore className="size-7 text-gray-900 dark:text-gray-100" />
                  <span className="text-lg font-bold tracking-tight">
                    SEPAKAT SHOES
                  </span>
                </div>
                <IconShoe className="size-7 opacity-80" />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* CONTENT: MENU & BACKGROUND ILUSTRASI */}
      <SidebarContent className="relative flex flex-col h-full overflow-hidden">
        {/* Navigasi Utama */}
        <div className="relative z-10">
          <NavMain items={data.navMain} />
        </div>
        
        {/* CONTAINER ILUSTRASI FOOTER.PNG */}
        <div className="mt-auto relative w-full h-[250px] pointer-events-none select-none">
          <img 
            src="/images/footer.jpg" 
            alt="Decoration"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[90%] h-auto object-contain opacity-10 grayscale dark:invert transition-opacity duration-300"
          />
        </div>
        

        {/* Navigasi Sekunder (jika ada) */}
        <div className="relative z-10">
          <NavSecondary items={data.navSecondary} />
        </div>
      </SidebarContent>

      {/* FOOTER: PROFIL ADMIN */}
      <SidebarFooter className="border-t border-gray-300 dark:border-gray-700 bg-white/80 dark:bg-black/80 backdrop-blur-md z-20">
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}