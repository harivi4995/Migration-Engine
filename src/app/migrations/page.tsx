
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
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Search, 
  MoreHorizontal, 
  Square, 
  RotateCcw,
  FileSearch,
  ArrowRight,
  Plus,
  MapPin,
  Loader2
} from "lucide-react"
import { useMemo, useState } from "react"
import { cn } from "@/lib/utils"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"

export function RouteDisplay({ source, target }: { source: string, target: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="px-2 py-0.5 bg-slate-50 text-[10px] font-bold text-slate-700 border border-slate-200 rounded">
        {source}
      </span>
      <ArrowRight className="h-3 w-3 text-slate-400" />
      <span className="px-2 py-0.5 bg-slate-50 text-[10px] font-bold text-slate-700 border border-slate-200 rounded">
        {target}
      </span>
    </div>
  )
}

export default function MigrationsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const db = useFirestore()
  
  const migrationsQuery = useMemo(() => {
    return query(collection(db, "migrations"), orderBy("createdAt", "desc"))
  }, [db])
  
  const { data: dbMigrations, loading } = useCollection(migrationsQuery)

  const initialMigrations = [
    { jobId: "MIG-2026-001", name: "Core Inventory Sync", source: "AWS RDS", target: "Snowflake", status: "Active", progress: 45, items: "12,400 records", frequency: "1,000" },
    { jobId: "MIG-2026-002", name: "Customer Auth Migration", source: "Firebase", target: "PostgreSQL", status: "Completed", progress: 100, items: "8,922 records", frequency: "2,000" },
  ]

  const allMigrations = useMemo(() => {
    const dbItems = dbMigrations || []
    return [...dbItems, ...initialMigrations]
  }, [dbMigrations])

  const filteredMigrations = allMigrations.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.jobId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight text-slate-800">Migration Dashboard</h1>
          <div className="ml-auto">
            <Button className="bg-primary hover:bg-primary/90 text-white font-semibold gap-2 h-9" asChild>
              <Link href="/new-migration">
                <div className="bg-white/20 p-0.5 rounded-sm border border-white/10 flex items-center justify-center">
                  <Plus className="h-3.5 w-3.5 stroke-[3px]" />
                </div>
                New Migration
              </Link>
            </Button>
          </div>
        </header>
        
        <main className="flex-1 p-8 space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search migrations..." 
                className="pl-10 bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {loading && <div className="flex items-center gap-2 text-xs font-bold text-slate-400"><Loader2 className="h-3 w-3 animate-spin" /> Syncing Engine Data...</div>}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="w-[150px] font-bold uppercase text-[10px] tracking-wider">Migration ID</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Migration Job</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Route</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Status</TableHead>
                  <TableHead className="w-[200px] font-bold uppercase text-[10px] tracking-wider">Items</TableHead>
                  <TableHead className="text-right font-bold uppercase text-[10px] tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMigrations.map((job) => (
                  <TableRow key={job.jobId} className="group hover:bg-slate-50 transition-colors">
                    <TableCell className="font-code text-xs font-semibold text-primary">{job.jobId}</TableCell>
                    <TableCell>
                      <span className="font-semibold text-sm">{job.name}</span>
                    </TableCell>
                    <TableCell>
                      <RouteDisplay source={job.source} target={job.target} />
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        job.status === "Active" ? "default" :
                        job.status === "Completed" ? "secondary" :
                        job.status === "Failed" ? "destructive" : "outline"
                      } className={cn("px-2 py-0.5 text-[10px] uppercase font-bold", job.status === 'Active' && 'animate-pulse')}>
                        {job.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-600">
                      {job.items}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem className="gap-2" asChild>
                            <Link href={`/migrations/${job.jobId}`}>
                              <FileSearch className="h-4 w-4" /> View Console
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" asChild>
                            <Link href={`/checkpoints?jobId=${job.jobId}`}>
                              <MapPin className="h-4 w-4" /> Checkpoints
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
