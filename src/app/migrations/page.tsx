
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
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Search, 
  MoreHorizontal, 
  FileSearch,
  ArrowRight,
  Plus,
  MapPin,
  Loader2,
  Database,
  FlaskConical,
  Settings2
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
import { collection, query, orderBy, addDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"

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
  const [isSeeding, setIsSeeding] = useState(false)
  const { toast } = useToast()
  const db = useFirestore()
  
  const migrationsQuery = useMemo(() => {
    return query(collection(db, "migrations"), orderBy("createdAt", "desc"))
  }, [db])
  
  const { data: dbMigrations, loading } = useCollection(migrationsQuery)

  const filteredMigrations = useMemo(() => {
    const data = dbMigrations || []
    return data.filter(m => 
      m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.jobId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.tenant?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [dbMigrations, searchTerm])

  const seedTestData = async () => {
    setIsSeeding(true)
    const testJobs = [
      {
        jobId: "MIG-2026-001",
        name: "Enterprise HubSpot Sync",
        tenant: "Marketing Ops",
        businessUnit: "Global Sales",
        source: "HubSpot",
        sourceToken: "demo-token-123",
        target: "Resulticks",
        status: "Active",
        progress: 65,
        items: "12,430 records",
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        autoCheckpointEnabled: true,
        checkpointIntervalRecords: 1000,
        checkpointIntervalMinutes: 15
      },
      {
        jobId: "MIG-2026-002",
        name: "Q1 Data Consolidation",
        tenant: "Data Engineering",
        businessUnit: "Finance",
        source: "MySQL",
        sourceToken: "db-pass-secure",
        target: "Snowflake",
        status: "Completed",
        progress: 100,
        items: "45,200 records",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        autoCheckpointEnabled: false,
        checkpointIntervalRecords: 1000,
        checkpointIntervalMinutes: 15
      },
      {
        jobId: "MIG-2026-003",
        name: "Legacy CRM Migration",
        tenant: "Salesforce Migration",
        businessUnit: "Customer Success",
        source: "Salesforce",
        sourceToken: "sf-oauth-test",
        target: "Resulticks",
        status: "Failed",
        progress: 42,
        items: "8,900 records",
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        autoCheckpointEnabled: false,
        checkpointIntervalRecords: 1000,
        checkpointIntervalMinutes: 15
      },
      {
        jobId: "MIG-2026-004",
        name: "Scheduled Lead Import",
        tenant: "Lead Gen BU",
        businessUnit: "Demand Gen",
        source: "HubSpot",
        sourceToken: "demo-token-999",
        target: "Resulticks",
        status: "Scheduled",
        progress: 0,
        items: "5,000 records",
        createdAt: new Date().toISOString(),
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        autoCheckpointEnabled: true,
        checkpointIntervalRecords: 500,
        checkpointIntervalMinutes: 10
      }
    ]

    try {
      for (const job of testJobs) {
        await addDoc(collection(db, "migrations"), job)
      }
      toast({
        title: "Test Data Seeded",
        description: "Four migrations with various statuses have been added to the engine.",
      })
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Seed Failed",
        description: "Could not add test data to Firestore.",
      })
    } finally {
      setIsSeeding(false)
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight text-slate-800">Migration Dashboard</h1>
          <div className="ml-auto flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="font-bold gap-2 text-slate-500" 
              onClick={seedTestData}
              disabled={isSeeding}
            >
              {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />}
              Seed Test Data
            </Button>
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
                placeholder="Search migrations, IDs, or tenants..." 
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
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Tenant / BU</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Route</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Status</TableHead>
                  <TableHead className="w-[150px] font-bold uppercase text-[10px] tracking-wider">Items</TableHead>
                  <TableHead className="text-right font-bold uppercase text-[10px] tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMigrations.length > 0 ? (
                  filteredMigrations.map((job) => (
                    <TableRow key={job.jobId} className="group hover:bg-slate-50 transition-colors">
                      <TableCell className="font-code text-xs font-semibold text-primary">{job.jobId}</TableCell>
                      <TableCell>
                        <span className="font-semibold text-sm">{job.name}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">{job.tenant || 'Global'}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{job.businessUnit || 'Default'}</span>
                        </div>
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
                              <Link href={`/migrations/${job.jobId}/connection`}>
                                <Settings2 className="h-4 w-4" /> Edit Connection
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
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400 gap-2">
                        <Database className="h-8 w-8 opacity-20" />
                        <p className="text-xs font-bold uppercase tracking-widest">
                          {loading ? 'Initializing Engine...' : 'No migration records matched your search.'}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
