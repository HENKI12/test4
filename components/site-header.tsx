
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function SiteHeader() {
  return (
    <header className="flex h-14 items-center border-b bg-[#800000] text-white shadow-sm">
      <div className="flex w-full items-center justify-between px-4 lg:px-6">
        {/* Kiri: Sidebar Trigger dan Judul */}
        <div className="flex items-center gap-4">
          <SidebarTrigger className="text-white" />
          <Separator orientation="vertical" className="h-6 bg-white" />
          <h1 className="text-lg font-semibold">Menu Utama</h1>
        </div>

      
      </div>
    </header>
  )
}
