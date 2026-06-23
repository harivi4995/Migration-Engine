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
import { Search, Filter, Download, FileText, ArrowRight, Loader2, Database } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { RouteDisplay } from "../migrations/page"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const globalLogs = [
  { timestamp: "2023-10-24 14:02:11", event: "Engine Init", status: "Info", details: "MigraFlow Engine v2.4 initialized on node-01.", user: "System" },
  { timestamp: "2023-10-24 14:05:45", event: "Auth Success", status: "Info", details: "Admin session established for operator m_chen.", user: "Security" },
  { timestamp: "2023-10-24 14:20:00", event: "System Audit", status: "Audit", details: "Global security mode verified on mfe-node-01.", user: "Security" },
]

export default function LogsPage() {
  const router = useRouter()
  const db = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  const migrationsQuery = useMemo(() => {
    return query(collection(db, "migrations"), orderBy("createdAt", "desc"))
  }, [db])
  
  const { data: migrations, loading } = useCollection(migrationsQuery)

  const filteredMigrations = useMemo(() => {
    if (!migrations) return []
    return migrations.filter(m => 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      m.jobId.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [migrations, searchTerm])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
          <SidebarTrigger />
          <div className="flex flex-col">
            <h1 className="text-sm font-bold font-headline tracking-tight text-slate-800 uppercase">Audit & Logs Dashboard</h1>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Cross-Migration Event Ledger</span>
          </div>
        </header>
        
        <main className="flex-1 p-8 space-y-6">
          <Tabs defaultValue="migrations" className="space-y-6">
            <div className="flex items-center justify-between">
              <TabsList className="bg-slate-100 border p-1">
                <TabsTrigger value="migrations" className="text-[10px] font-bold uppercase tracking-wider px-6">Migration Audits</TabsTrigger>
                <TabsTrigger value="system" className="text-[10px] font-bold uppercase tracking-wider px-6">System Events</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search IDs or names..." 
                    className="pl-10 bg-white h-9 text-xs" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" className="gap-2 font-bold text-[10px] uppercase h-9">
                  <Download className="h-4 w-4" /> Export All
                </Button>
              </div>
            </div>

            <TabsContent value="migrations" className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">Migration Job</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">Route</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">Status</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">Processed</TableHead>
                      <TableHead className="text-right font-bold uppercase text-[10px] tracking-wider">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-40 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <Loader2 className="h-6 w-6 animate-spin" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Querying Engine Audit Trail...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredMigrations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-40 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <Database className="h-8 w-8 opacity-20" />
                            <p className="text-[10px] font-bold uppercase tracking-widest">No matching migration logs found.</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMigrations.map((m) => (
                        <TableRow key={m.jobId} className="hover:bg-slate-50 transition-colors">
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold text-sm text-slate-900">{m.name}</span>
                              <span className="text-[10px] font-bold text-primary font-code uppercase">{m.jobId}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <RouteDisplay source={m.source} target={m.target} />
                          </TableCell>
                          <TableCell>
                            <Badge variant={m.status === 'Active' ? 'default' : (m.status === 'Failed' ? 'destructive' : 'secondary')} className="text-[9px] font-black uppercase">
                              {m.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs font-medium text-slate-500 font-code">
                            {m.items}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              size="sm" 
                              variant="secondary" 
                              className="gap-2 font-bold text-[10px] uppercase h-8 px-4"
                              onClick={() => router.push(`/migrations/${m.jobId}/audit`)}
                            >
                              <FileText className="h-3.5 w-3.5" /> View Audit <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="system" className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider w-[180px]">Timestamp</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">Level</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">Event Type</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">User</TableHead>
                      <TableHead className="font-bold uppercase text-[10px] tracking-wider">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {globalLogs.map((log, i) => (
                      <TableRow key={i} className="hover:bg-slate-50 transition-colors">
                        <TableCell className="font-code text-[11px] font-medium text-slate-500 whitespace-nowrap">
                          {log.timestamp}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`text-[9px] uppercase font-black px-2 py-0 border-none ${
                              log.status === 'Error' ? 'text-red-700 bg-red-50' :
                              log.status === 'Warning' ? 'text-amber-700 bg-amber-50' :
                              log.status === 'Audit' ? 'text-blue-700 bg-blue-50' :
                              'text-slate-600 bg-slate-100'
                            }`}
                          >
                            {log.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-bold text-xs">{log.event}</TableCell>
                        <TableCell className="text-xs font-medium text-slate-500">{log.user}</TableCell>
                        <TableCell className="text-xs font-medium text-slate-600 max-w-md truncate">
                          {log.details}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
