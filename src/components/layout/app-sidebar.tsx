"use client"

import * as React from "react"
import {
  LayoutDashboard,
  TableProperties,
  ArrowLeftRight,
  ClipboardList,
  Terminal,
  ShieldAlert,
  Settings,
  Database,
  Search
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
import Link from "next/link"
import { usePathname } from "next/navigation"

const navigation = {
  main: [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Migrations", href: "/migrations", icon: TableProperties },
    { name: "Field Mapping", href: "/mapping", icon: ArrowLeftRight },
  ],
  tools: [
    { name: "Troubleshooting", href: "/troubleshoot", icon: ShieldAlert },
    { name: "Audit Trail", href: "/logs", icon: ClipboardList },
    { name: "CLI Console", href: "/cli", icon: Terminal },
  ],
}

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Database className="h-6 w-6" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-lg font-bold tracking-tight text-white">MigraFlow</span>
            <span className="text-xs font-medium text-white/60">ENGINE V2.4</span>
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
        
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/40 font-semibold tracking-wider px-4 py-2 uppercase text-[10px]">Developer Tools</SidebarGroupLabel>
          <SidebarMenu>
            {navigation.tools.map((item) => (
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
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="hover:bg-sidebar-accent">
              <Settings className="h-4 w-4" />
              <span className="font-medium group-data-[collapsible=icon]:hidden">Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}