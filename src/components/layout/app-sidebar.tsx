
"use client"

import * as React from "react"
import {
  LayoutDashboard,
  TableProperties,
  ArrowLeftRight,
  ClipboardList,
  Terminal,
  Settings,
  Database,
  MapPin,
  BarChart3,
  LogOut,
  User
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth, useUser } from "@/firebase"
import { signOut } from "firebase/auth"

const navigation = {
  main: [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Migrations", href: "/migrations", icon: TableProperties },
    { name: "Field Mapping", href: "/mapping", icon: ArrowLeftRight },
    { name: "Checkpoints", href: "/checkpoints", icon: MapPin },
    { name: "Audit & Logs", href: "/logs", icon: ClipboardList },
    { name: "Reports", href: "/reports", icon: BarChart3 },
    { name: "CLI Console", href: "/cli", icon: Terminal },
  ],
}

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { auth } = useAuth()
  const { user } = useUser()

  const handleLogout = async () => {
    if (!auth) return
    await signOut(auth)
    router.push("/login")
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Database className="h-6 w-6" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-lg font-bold tracking-tight text-white uppercase">MigraFlow</span>
            <span className="text-[10px] font-bold text-white/40 tracking-widest uppercase">Engine V2.4</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/40 font-semibold tracking-wider px-4 py-2 uppercase text-[10px]">Operations</SidebarGroupLabel>
          <SidebarMenu>
            {navigation.main.map((item) => (
              <SidebarMenuItem key={item.name}>
                <SidebarMenuButton 
                  asChild 
                  isActive={pathname === item.href}
                  className="hover:bg-sidebar-accent transition-colors duration-200"
                >
                  <Link href={item.href} className="flex items-center gap-3">
                    <item.icon className="h-4 w-4" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-4 space-y-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === '/settings'} className="hover:bg-sidebar-accent">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                <span className="font-medium group-data-[collapsible=icon]:hidden">Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          
          <div className="px-2 py-2 mt-4 bg-slate-900/50 rounded-lg border border-slate-800 group-data-[collapsible=icon]:hidden">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                <User className="h-4 w-4" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-bold text-white truncate">{user?.email?.split('@')[0] || 'Operator'}</span>
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-tighter">Authorized Admin</span>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full justify-start text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-2 h-8 px-2"
              onClick={handleLogout}
            >
              <LogOut className="h-3.5 w-3.5" /> Log Out Engine
            </Button>
          </div>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
