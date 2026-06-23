
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  Download, 
  Plus, 
  User,
  LayoutGrid,
  Settings,
  Loader2,
  History,
  MapPin,
  ArrowRight,
  ChevronLeft,
  Database,
  Search
} from "lucide-react"
import { useSearchParams, useRouter } from "next/navigation"
import { Suspense, useState, useMemo, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy, where } from "firebase/firestore"
import { Input } from "@/components/ui/input"
import { RouteDisplay } from "../migrations/page"

function CheckpointContent() {
  const router = useRouter()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const db = useFirestore()
  
  const migrationIdParam = searchParams.get('jobId')
  
  const [isCreating, setIsCreating] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  // Fetch all migrations for the cumulative view
  const migrationsQuery = useMemo(() => {
    return query(collection(db, "migrations"), orderBy("createdAt", "desc"))
  }, [db])
  const { data: dbMigrations, loading: migrationsLoading } = useCollection(migrationsQuery)

  // Find current job name if parameter exists
  const activeJob = useMemo(() => {
    if (!migrationIdParam || !dbMigrations) return null;
    return dbMigrations.find(m => m.jobId === migrationIdParam) || null;
  }, [migrationIdParam, dbMigrations]);

  // Local state for checkpoints
  const [historyItems, setHistoryItems] = useState([
    { id: "CP-001", timestamp: "10:15 AM", records: "3,000", phase: "Extraction", status: "Archive" },
    { id: "CP-002", timestamp: "10:25 AM", records: "6,000", phase: "Validation", status: "Archive" },
    { id: "CP-003", timestamp: "10:35 AM", records: "9,000", phase: "Transformation", status: "Archive" },
    { id: "CP-004", timestamp: "10:45 AM", records: "12,000", phase: "Transformation", status: "Active" },
  ])

  const latestCheckpoint = useMemo(() => historyItems[historyItems.length - 1], [historyItems])

  const handleCreateCheckpoint = async () => {
    setIsCreating(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const nextId = `CP-00${historyItems.length + 1}`
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const recordsVal = (parseInt(latestCheckpoint.records.replace(/,/g, '')) + 1000).toLocaleString()
    
    const newCheckpoint = {
      id: nextId,
      timestamp: now,
      records: recordsVal,
      phase: "Transformation",
      status: "Active"
    }

    const updatedHistory = historyItems.map(item => ({
      ...item,
      status: "Archive"
    }))

    setHistoryItems([...updatedHistory, newCheckpoint])
    setIsCreating(false)

    toast({
      title: "Checkpoint Generated",
      description: `State snapshot ${nextId} successfully captured and stored.`,
    })
  }

  const handleDownload = () => {
    toast({
      title: "Preparing Download",
      description: "Compiling checkpoint JSON schema...",
    })
    setTimeout(() => {
      const element = document.createElement("a");
      const file = new Blob(["{ \"checkpoint\": \"data\" }"], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `migration_checkpoint_${migrationIdParam}.json`;
      document.body.appendChild(element);
      element.click();
    }, 1000)
  }

  const filteredMigrations = useMemo(() => {
    if (!dbMigrations) return []
    return dbMigrations.filter(m => 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      m.jobId.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [dbMigrations, searchTerm])

  // If no jobId is selected, show the cumulative dashboard
  if (!migrationIdParam) {
    return (
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <h1 className="text-sm font-bold font-headline tracking-tight text-slate-800 uppercase">Global Checkpoint Dashboard</h1>
          </div>
          <div className="ml-auto">
             <div className="h-8 w-8 rounded-full bg-slate-100 border flex items-center justify-center text-slate-500">
              <User className="h-4 w-4" />
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 space-y-8 max-w-6xl mx-auto w-full">
          <div className="space-y-2">
            <h2 className="text-3xl font-black tracking-tight text-slate-900">Checkpoint Management</h2>
            <p className="text-sm text-slate-500 font-medium">Select a migration job to manage state snapshots and persistence strategy.</p>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search migrations..." 
                className="pl-10 bg-white h-11" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Migration Job</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Route</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Status</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Auto-Interval</TableHead>
                  <TableHead className="text-right font-bold uppercase text-[10px] tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {migrationsLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span className="text-xs font-bold uppercase tracking-widest">Loading engine data...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredMigrations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-slate-500 font-medium">
                      No migration records found.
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
                        <Badge variant={m.status === 'Active' ? 'default' : 'outline'} className="text-[9px] font-black uppercase">
                          {m.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-600">
                            {m.autoCheckpointEnabled ? `${(m.checkpointIntervalRecords || 1000).toLocaleString()} rec` : 'Disabled'}
                          </span>
                          {m.autoCheckpointEnabled && <span className="text-[10px] text-slate-400">{m.checkpointIntervalMinutes || 15} min</span>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          className="gap-2 font-bold text-[10px] uppercase h-8 px-4"
                          onClick={() => router.push(`/checkpoints?jobId=${m.jobId}`)}
                        >
                          Manage <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </main>
      </SidebarInset>
    )
  }

  // Job-specific Checkpoint Manager View
  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
        <SidebarTrigger />
        <Button variant="ghost" className="gap-2 font-bold text-slate-500 h-9" onClick={() => router.push('/checkpoints')}>
          <ChevronLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
        <div className="flex items-center gap-2 ml-4 border-l pl-4">
          <LayoutGrid className="h-5 w-5 text-slate-400" />
          <div className="flex flex-col">
            <h1 className="text-sm font-bold font-headline tracking-tight text-slate-800 uppercase">Engine Console</h1>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Snapshots: {activeJob?.name || migrationIdParam}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-8 bg-white max-w-5xl mx-auto w-full space-y-10">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-black tracking-tight text-slate-900">Checkpoint Manager</h2>
              <Badge variant="secondary" className="bg-slate-100 text-primary font-bold px-3 py-1">
                {migrationIdParam}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 font-medium">Managing state snapshots for the {activeJob?.name || 'pipeline'}.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 font-bold px-4" onClick={() => router.push(`/checkpoints/rules?jobId=${migrationIdParam}`)}>
              <Settings className="h-4 w-4" /> Configure Rules
            </Button>
            <Button 
              className="bg-primary hover:bg-primary/90 text-white gap-2 font-bold px-6"
              onClick={handleCreateCheckpoint}
              disabled={isCreating}
            >
              {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Create Checkpoint Now
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-8 py-8 border-y border-slate-100">
          <div className="text-center space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Last Checkpoint</div>
            <div className="text-xl font-bold text-slate-900">{latestCheckpoint.timestamp}</div>
          </div>
          <div className="text-center space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Records Saved</div>
            <div className="text-xl font-bold text-slate-900 tabular-nums">{latestCheckpoint.records}</div>
            <div className="text-[10px] font-bold text-slate-400">total persisted</div>
          </div>
          <div className="text-center space-y-3">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Active Snapshot</div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-[11px] font-medium text-slate-500 font-code">{latestCheckpoint.id}.json</span>
              <Button size="sm" variant="secondary" className="bg-indigo-500 hover:bg-indigo-600 text-white gap-2 h-8 px-4 text-xs font-bold" onClick={handleDownload}>
                <Download className="h-3.5 w-3.5" /> Download
              </Button>
            </div>
          </div>
          <div className="text-center space-y-1 p-4 bg-slate-50 rounded-xl border border-slate-100 ring-4 ring-primary/5">
            <div className="text-[10px] font-bold uppercase tracking-widest text-primary">Auto-checkpoint Every</div>
            <div className="text-xl font-bold text-slate-900 tabular-nums">
              {activeJob?.autoCheckpointEnabled 
                ? (activeJob.checkpointIntervalRecords || 1000).toLocaleString() 
                : "DISABLED"}
            </div>
            <div className="text-[10px] font-bold text-slate-400">{activeJob?.autoCheckpointEnabled ? 'records' : 'auto-save off'}</div>
          </div>
        </div>

        <div className="flex justify-start">
          <Badge className="bg-teal-500 hover:bg-teal-500 text-white font-bold px-3 py-1 border-none rounded-md">
            {latestCheckpoint.id} (Active)
          </Badge>
        </div>

        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Checkpoint History</h3>
          </div>
          
          <div className="border rounded-xl overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-slate-200">
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider text-center">ID</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider text-center">Timestamp</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider text-center">Records</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider text-center">Phase</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...historyItems].reverse().map((cp) => (
                  <TableRow key={cp.id} className="border-slate-100">
                    <TableCell className="text-center text-xs font-medium text-slate-600">{cp.id}</TableCell>
                    <TableCell className="text-center text-xs font-medium text-slate-600">{cp.timestamp}</TableCell>
                    <TableCell className="text-center text-xs font-medium text-slate-600">{cp.records}</TableCell>
                    <TableCell className="text-center">
                      <span className={cp.status === 'Active' ? 'text-primary font-bold text-xs' : 'text-xs font-medium text-slate-600'}>
                        {cp.phase}
                      </span>
                    </TableCell>
                    <TableCell className="flex items-center justify-center gap-2">
                      <Button size="sm" className="bg-indigo-500 hover:bg-indigo-600 text-white h-7 px-4 text-[10px] font-bold uppercase tracking-wider" onClick={() => router.push(`/checkpoints/resume?checkpointId=${cp.id}&jobId=${migrationIdParam}`)}>
                        Resume
                      </Button>
                      <Button size="sm" variant="secondary" className="bg-indigo-500 hover:bg-indigo-600 text-white h-7 px-4 text-[10px] font-bold uppercase tracking-wider gap-2" onClick={handleDownload}>
                        <Download className="h-3 w-3" /> Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 pt-6">
          <Button 
            className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold px-8 py-6 gap-2 text-sm shadow-md"
            onClick={() => router.push(`/checkpoints/resume?jobId=${migrationIdParam}`)}
          >
            <History className="h-4 w-4" /> Resume from Last Checkpoint
          </Button>
          <Button 
            variant="destructive" 
            className="bg-red-500 hover:bg-red-600 text-white font-bold px-8 py-6 text-sm shadow-md"
            onClick={() => router.push(`/checkpoints/rollback?jobId=${migrationIdParam}`)}
          >
            Rollback to Checkpoint
          </Button>
        </div>
      </main>
    </SidebarInset>
  )
}

export default function CheckpointManagerPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Manager...</div>}>
        <CheckpointContent />
      </Suspense>
    </SidebarProvider>
  )
}
