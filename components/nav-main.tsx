"use client"

import { IconCirclePlusFilled, type Icon } from "@tabler/icons-react"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname } from "next/navigation"
import clsx from "clsx"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: Icon
  }[]
}) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2 bg-white text-[#800000] p-2 h-full">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton
              tooltip="Quick Create"
              className={clsx(
                "min-w-8 duration-200 ease-linear rounded-md",
                pathname === "/dashboard-full"
                  ? "bg-[#A52A2A] text-white font-semibold"
                  : "hover:bg-[#A52A2A]/80 hover:text-white text-[#800000]"
              )}
              asChild
            >
              <Link href="/dashboard-full">
                <IconCirclePlusFilled className="size-5" />
                <span>Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarMenu>
          {items.map((item) => {
            const isActive = pathname === item.url

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={item.title}
                  className={clsx(
                    isActive
                      ? "bg-[#A52A2A] text-white font-semibold"
                      : "hover:bg-[#A52A2A]/80 hover:text-white text-[#800000]",
                    "duration-150 ease-in-out rounded-md"
                  )}
                  asChild
                >
                  <Link href={item.url}>
                    {item.icon && <item.icon className="size-5" />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
