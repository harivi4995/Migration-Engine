
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Filter, Download, Info } from "lucide-react"
import { Button } from "@/components/ui/button"

const logs = [
  { timestamp: "2023-10-24 14:02:11", event: "Job Started", status: "Info", details: "Migration MIG-2026-001 successfully initialized (Source: HubSpot).", user: "System" },
  { timestamp: "2023-10-24 14:05:45", event: "Connection Error", status: "Error", details: "HubSpot API connection timeout for MIG-2026-003. Retrying attempt 1/3.", user: "System" },
  { timestamp: "2023-10-24 14:08:22", event: "Sync Error", status: "Error", details: "Failed to parse HubSpot JSON payload for record ID: HubSpot_v2_9921. Schema mismatch.", user: "System" },
  { timestamp: "2023-10-24 14:12:30", event: "Job Paused", status: "Warning", details: "User requested pause on MIG-2026-004.", user: "m_chen" },
  { timestamp: "2023-10-24 14:15:00", event: "Job Resume", status: "Info", details: "Resuming data pipeline for MIG-2026-004 to Resulticks Instance.", user: "m_chen" },
  { timestamp: "2023-10-24 14:20:00", event: "System Audit", status: "Audit", details: "Global FIPS Compliance mode toggled by m_chen on mfe-node-01.", user: "m_chen" },
]

export default function LogsPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight text-slate-800">Audit Trail & Logs</h1>
        </header>
        
        <main className="flex-1 p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search logs..." className="pl-10 bg-white" />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2 font-medium">
                <Filter className="h-4 w-4" /> Filter Logs
              </Button>
              <Button variant="outline" className="gap-2 font-medium">
                <Download className="h-4 w-4" /> Export Report
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider w-[180px]">Timestamp</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Level</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Event Type</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">User</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Details</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log, i) => (
                  <TableRow key={i} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="font-code text-[11px] font-medium text-slate-500 whitespace-nowrap">
                      {log.timestamp}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={`text-[10px] uppercase font-bold px-2 py-0 ${
                          log.status === 'Error' ? 'border-red-200 text-red-700 bg-red-50' :
                          log.status === 'Warning' ? 'border-amber-200 text-amber-700 bg-amber-50' :
                          log.status === 'Audit' ? 'border-blue-200 text-blue-700 bg-blue-50' :
                          'border-slate-200 text-slate-600'
                        }`}
                      >
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-xs">{log.event}</TableCell>
                    <TableCell className="text-xs font-medium text-slate-500">{log.user}</TableCell>
                    <TableCell className="text-xs font-medium text-slate-600 max-w-md truncate">
                      {log.details}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Info className="h-4 w-4 text-slate-400" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
