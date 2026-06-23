"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  Pause, 
  Play,
  Eye, 
  User, 
  LayoutGrid,
  Activity,
  CheckCircle2,
  AlertCircle,
  Database,
  ArrowRight,
  MapPin
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { RouteDisplay } from "../page"

export default function ExecutionPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const migrationId = params.id as string

  const [isPaused, setIsPaused] = useState(false)
  const [globalProgress, setGlobalProgress] = useState(65)
  const [processedCount, setProcessedCount] = useState(12430)

  // Simulate live data updates
  useEffect(() => {
    if (isPaused) return

    const interval = setInterval(() => {
      setGlobalProgress(prev => Math.min(prev + 0.1, 99.9))
      setProcessedCount(prev => prev + Math.floor(Math.random() * 5))
    }, 2000)

    return () => clearInterval(interval)
  }, [isPaused])

  const handlePauseToggle = () => {
    setIsPaused(!isPaused)
    toast({
      title: isPaused ? "Pipeline Resumed" : "Pipeline Paused",
      description: `Data flow for ${migrationId} has been ${isPaused ? 'restored' : 'suspended'}.`,
    })
  }

  const handleAbort = () => {
    toast({
      variant: "destructive",
      title: "Confirm Abort",
      description: "Are you sure? This will terminate all active threads. Click again to confirm.",
      action: (
        <Button variant="destructive" size="sm" onClick={() => router.push('/migrations')}>
          Confirm Abort
        </Button>
      ),
    })
  }

  const entityTotals = [
    { label: "Templates", count: 125, total: 200 },
    { label: "Lists", count: 48, total: 50 },
    { label: "Workflows", count: 16, total: 16 },
    { label: "Landing Pages", count: 22, total: 30 },
    { label: "Forms", count: 12, total: 12 },
  ]

  const phases = [
    { label: "Source Authentication", progress: 100, status: "completed" },
    { label: "Data Extraction", progress: 100, status: "completed" },
    { label: "Validation & Scrubbing", progress: 100, status: "completed" },
    { label: "Schema Transformation", progress: isPaused ? 65 : 72, status: isPaused ? "paused" : "active" },
    { label: "Loading to Target", progress: 0, status: "pending" },
    { label: "Cleanup & Finalization", progress: 0, status: "pending" },
  ]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-slate-400" />
            <div className="flex flex-col">
              <h1 className="text-sm font-bold font-headline tracking-tight text-slate-800">Resulticks Migration Engine</h1>
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Runtime Console</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-red-50 rounded-full border border-red-100">
              <span className={`h-2 w-2 rounded-full ${isPaused ? 'bg-amber-500' : 'bg-red-500 animate-pulse'}`} />
              <span className={`text-[10px] font-black uppercase tracking-tighter ${isPaused ? 'text-amber-600' : 'text-red-600'}`}>
                {isPaused ? 'SUSPENDED' : 'LIVE'}: {migrationId}
              </span>
            </div>
            <div className="h-8 w-8 rounded-full bg-slate-100 border flex items-center justify-center text-slate-500">
              <User className="h-4 w-4" />
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 bg-slate-50/50 space-y-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Live Migration Execution</h2>
                <RouteDisplay source="HubSpot" target="Resulticks Instance" />
              </div>
              <div className="flex gap-2">
                <Button 
                  className={`${isPaused ? 'bg-teal-600 hover:bg-teal-700' : 'bg-primary hover:bg-primary/90'} text-white gap-2 font-bold px-6 shadow-sm`}
                  onClick={handlePauseToggle}
                >
                  {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                  {isPaused ? 'Resume Pipeline' : 'Pause Pipeline'}
                </Button>
                <Button variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/5 font-bold px-6" onClick={handleAbort}>
                  Abort Job
                </Button>
                <Button variant="secondary" className="gap-2 font-bold px-6" onClick={() => router.push(`/checkpoints?jobId=${migrationId}`)}>
                  <MapPin className="h-4 w-4" /> Checkpoints
                </Button>
                <Button variant="secondary" className="gap-2 font-bold px-6" onClick={() => router.push(`/migrations/${migrationId}/audit`)}>
                  <Eye className="h-4 w-4" /> Record Audit
                </Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="grid grid-cols-4 gap-8">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Current Phase</span>
                  <span className="text-base font-bold text-slate-900">Transformation</span>
                </div>
                <div className="flex flex-col gap-1 border-l pl-8">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Started</span>
                  <span className="text-base font-bold text-slate-900">10:15 AM</span>
                </div>
                <div className="flex flex-col gap-1 border-l pl-8">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Duration</span>
                  <span className="text-base font-bold text-slate-900">32 min</span>
                </div>
                <div className="flex flex-col gap-1 border-l pl-8">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Remaining</span>
                  <span className="text-base font-bold text-slate-900">~08 min</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden">
              <CardHeader className="bg-white border-b pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Global Sync Progress</CardTitle>
                  <span className="text-2xl font-black text-primary">{globalProgress.toFixed(1)}%</span>
                </div>
                <Progress value={globalProgress} className={`h-3 bg-slate-100 rounded-full ${isPaused ? '[&>div]:bg-amber-500' : '[&>div]:bg-primary'}`} />
              </CardHeader>
              <CardContent className="p-8 space-y-8 bg-white">
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { label: "Processed", value: processedCount.toLocaleString(), icon: Database },
                    { label: "Succeeded", value: (processedCount - 69).toLocaleString(), icon: CheckCircle2, color: "text-green-600" },
                    { label: "Failed", value: "69", icon: AlertCircle, color: "text-red-600" },
                    { label: "Throughput", value: isPaused ? "0.0 GB/s" : "2.4 GB/s", icon: Activity },
                  ].map((stat) => (
                    <div key={stat.label} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <stat.icon className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">{stat.label}</span>
                      </div>
                      <div className={`text-xl font-bold tracking-tight ${stat.color || 'text-slate-800'}`}>
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Phase Sequential Progress</span>
                    <div className="flex-1 h-px bg-slate-100" />
                  </div>
                  <div className="space-y-4">
                    {phases.map((phase) => (
                      <div key={phase.label} className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-4 text-xs font-bold text-slate-600">
                          {phase.label}
                        </div>
                        <div className="col-span-6">
                          <Progress 
                            value={phase.progress} 
                            className={`h-2 rounded-full bg-slate-100 ${
                              phase.status === 'completed' ? '[&>div]:bg-green-500' :
                              phase.status === 'active' ? '[&>div]:bg-primary animate-pulse' : 
                              phase.status === 'paused' ? '[&>div]:bg-amber-500' : ''
                            }`} 
                          />
                        </div>
                        <div className="col-span-2 text-right">
                          <Badge variant="outline" className={`text-[9px] uppercase font-black px-2 py-0 border-none ${
                            phase.status === 'completed' ? 'text-green-600 bg-green-50' :
                            phase.status === 'active' ? 'text-primary bg-blue-50' :
                            phase.status === 'paused' ? 'text-amber-600 bg-amber-50' :
                            'text-slate-400 bg-slate-100'
                          }`}>
                            {phase.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-8">
              <Card className="border-none shadow-sm bg-slate-900 text-white">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Entity Transfer Totals</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {entityTotals.map((entity) => (
                    <div key={entity.label} className="space-y-2">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-300">{entity.label}</span>
                        <span>{entity.count} / {entity.total}</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary" 
                          style={{ width: `${(entity.count / entity.total) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-500">Last Records Processed</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-50 font-code text-[10px]">
                    {[
                      { id: "WF-1008", name: "Onboarding Flow", status: "SUCCESS" },
                      { id: "WF-1007", name: "Checkout Sequence", status: "SUCCESS" },
                      { id: "LP-0022", name: "Winter Promo", status: "FAIL", error: "Missing Tag" },
                      { id: "WF-1006", name: "Dormant User Re-eng", status: "SUCCESS" },
                    ].map((record, i) => (
                      <div key={i} className="flex items-center justify-between px-6 py-2.5 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-primary font-bold">{record.id}</span>
                          <span className="text-slate-500">{record.name}</span>
                        </div>
                        <Badge variant="outline" className={`text-[8px] font-black ${
                          record.status === 'SUCCESS' ? 'text-green-600 border-green-200 bg-green-50' : 'text-red-600 border-red-200 bg-red-50'
                        }`}>
                          {record.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 text-center border-t">
                    <Button variant="ghost" style={{ fontSize: '10px' }} className="font-bold text-primary gap-1 uppercase tracking-widest" onClick={() => router.push(`/migrations/${migrationId}/audit`)}>
                      Full Record Audit <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
