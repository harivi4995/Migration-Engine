
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { 
  Pause, 
  XSquare, 
  Eye, 
  Bell, 
  User, 
  LayoutGrid
} from "lucide-react"
import { useParams } from "next/navigation"

export default function ExecutionPage() {
  const params = useParams()
  const jobId = params.id as string

  const entityTotals = [
    { label: "Templates", count: 125 },
    { label: "Lists", count: 48 },
    { label: "Workflows", count: 16 },
    { label: "Landing Pages", count: 22 },
    { label: "Forms", count: 12 },
  ]

  const phases = [
    { label: "HubSpot Auth", progress: 100, active: false },
    { label: "Extraction", progress: 100, active: false },
    { label: "Validation", progress: 100, active: false },
    { label: "Transformation (Active)", progress: 45, active: true },
    { label: "Loading", progress: 0, active: false },
    { label: "Finalization", progress: 0, active: false },
  ]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-slate-400" />
            <h1 className="text-lg font-bold font-headline tracking-tight text-slate-700">Resulticks Migration Engine</h1>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <Badge variant="destructive" className="bg-red-500 hover:bg-red-600 font-bold px-3 py-1 rounded-full text-[10px] uppercase tracking-wider">
              {jobId || 'MIG-2026-001'} LIVE
            </Badge>
            <Button variant="ghost" size="icon" className="text-slate-500">
              <Bell className="h-5 w-5" />
            </Button>
            <div className="h-8 w-8 rounded bg-slate-200 flex items-center justify-center text-slate-500">
              <User className="h-5 w-5" />
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 max-w-5xl mx-auto w-full space-y-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-800">Live Migration Execution</h2>
              <Badge variant="secondary" className="bg-blue-500 text-white hover:bg-blue-600 rounded-full px-3 font-bold text-[10px]">
                In Progress
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 font-bold px-6">
                <Pause className="h-4 w-4 fill-current" /> Pause
              </Button>
              <Button variant="destructive" className="bg-red-500 hover:bg-red-600 text-white font-bold px-6">
                Abort
              </Button>
              <Button className="bg-indigo-500 hover:bg-indigo-600 text-white gap-2 font-bold px-6">
                <Eye className="h-4 w-4" /> View Logs
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Overall Progress</h3>
                <Progress value={65} className="h-4 bg-slate-100 [&>div]:bg-teal-500 rounded-sm" />
                <div className="grid grid-cols-4 gap-2 pt-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Current Phase</p>
                    <p className="text-xs font-bold text-slate-700">Transformation</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Started</p>
                    <p className="text-xs font-bold text-slate-700">10:15 AM</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Duration</p>
                    <p className="text-xs font-bold text-slate-700">32 min</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Remaining</p>
                    <p className="text-xs font-bold text-slate-700">~08 min</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest text-center">Entity Totals</h3>
              <div className="space-y-2 max-w-[240px] mx-auto">
                {entityTotals.map((entity) => (
                  <div key={entity.label} className="flex items-center justify-between group">
                    <span className="text-sm font-medium text-slate-600">{entity.label}</span>
                    <Badge className="bg-blue-500 text-white hover:bg-blue-600 font-bold min-w-[40px] justify-center">
                      {entity.count}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t pt-12 space-y-8">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest text-center">Phase Progress</h3>
            <div className="max-w-3xl mx-auto space-y-4">
              {phases.map((phase) => (
                <div key={phase.label} className="grid grid-cols-12 gap-6 items-center">
                  <div className="col-span-4 flex justify-end">
                    <Badge 
                      className={`rounded-full px-4 py-1 text-[10px] font-bold border-none ${
                        phase.active ? 'bg-blue-500 text-white' : 
                        phase.progress === 100 ? 'bg-teal-500 text-white' : 
                        'bg-slate-400 text-white'
                      }`}
                    >
                      {phase.label}
                    </Badge>
                  </div>
                  <div className="col-span-8">
                    <Progress value={phase.progress} className={`h-4 rounded-sm bg-slate-100 ${phase.progress > 0 ? '[&>div]:bg-teal-500' : ''}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-8 pt-8 border-t text-center">
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Records Processed</p>
              <p className="text-2xl font-bold text-slate-700">12,430</p>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Succeeded</p>
              <p className="text-2xl font-bold text-slate-700">12,361</p>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Failed</p>
              <p className="text-2xl font-bold text-slate-700">69</p>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Current Record</p>
              <p className="text-2xl font-bold text-slate-700">WF-1008</p>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
