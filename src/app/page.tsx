
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Clock, 
  ArrowRight, 
  ShieldCheck, 
  Cpu, 
  Globe,
  Terminal,
  Plus,
  ChartColumn
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { RouteDisplay } from "./migrations/page"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { useRouter } from "next/navigation"
import { useEffect, useState, useMemo } from "react"
import { collection, query, orderBy, limit } from "firebase/firestore"

export default function Dashboard() {
  const { user, loading: authLoading } = useUser()
  const db = useFirestore()
  const [isInitializing, setIsInitializing] = useState(true)

  // Fetch all migrations for stats
  const migrationsQuery = useMemo(() => query(collection(db, "migrations")), [db])
  const { data: migrations, loading: migrationsLoading } = useCollection(migrationsQuery)

  // Fetch recent migrations for the monitor
  const recentQuery = useMemo(() => query(collection(db, "migrations"), orderBy("createdAt", "desc"), limit(3)), [db])
  const { data: recentMigrations } = useCollection(recentQuery)

  useEffect(() => {
    if (!authLoading && !migrationsLoading) {
      const timer = setTimeout(() => setIsInitializing(false), 500)
      return () => clearTimeout(timer)
    }
  }, [authLoading, migrationsLoading])

  const stats = useMemo(() => {
    const data = migrations || []
    const total = data.length
    const active = data.filter(m => m.status === 'Active').length
    const completed = data.filter(m => m.status === 'Completed').length
    const failed = data.filter(m => m.status === 'Failed').length

    return [
      { label: "Total Migrations", value: total.toLocaleString(), icon: ChartColumn, color: "text-blue-600", bg: "bg-blue-100" },
      { label: "Active/Running", value: active.toLocaleString(), icon: Activity, color: "text-accent", bg: "bg-teal-100" },
      { label: "Completed", value: completed.toLocaleString(), icon: CheckCircle2, color: "text-green-600", bg: "bg-green-100" },
      { label: "Failed", value: failed.toLocaleString(), icon: AlertCircle, color: "text-red-600", bg: "bg-red-100" },
    ]
  }, [migrations])

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Initializing Engine...</p>
        </div>
      </div>
    )
  }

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
        
        <main className="flex-1 space-y-6 p-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.label} className="border-none shadow-sm overflow-hidden group">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bg} ${stat.color} transition-transform group-hover:scale-110`}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-green-500 font-medium">+100%</span> since initialization
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-7">
            <Card className="md:col-span-4 border-none shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-headline">Active Migration Monitors</CardTitle>
                    <CardDescription>Real-time throughput and progress monitoring</CardDescription>
                  </div>
                  <Link href="/migrations" className="text-xs font-bold text-primary flex items-center gap-1 hover:underline uppercase tracking-widest">
                    View all <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {recentMigrations && recentMigrations.length > 0 ? (
                    recentMigrations.map((job) => (
                      <div key={job.jobId} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <span className="font-bold text-sm block">{job.jobId}: {job.name}</span>
                            <RouteDisplay source={job.source} target={job.target} />
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            job.status === "Completed" ? "bg-green-100 text-green-700" :
                            job.status === "Failed" ? "bg-red-100 text-red-700" :
                            "bg-blue-100 text-blue-700"
                          }`}>
                            {job.status}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-1000 ease-in-out ${
                              job.status === "Failed" ? "bg-red-500" : 
                              job.status === "Completed" ? "bg-green-500" : "bg-primary animate-pulse"
                            }`}
                            style={{ width: `${job.progress || (job.status === 'Completed' ? 100 : 0)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-muted-foreground font-medium">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {new Date(job.createdAt).toLocaleDateString()}
                          </span>
                          <span>{job.progress || (job.status === 'Completed' ? 100 : 0)}% Synchronized</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="h-40 flex flex-col items-center justify-center text-slate-400 gap-2 border-2 border-dashed rounded-xl">
                      <Globe className="h-8 w-8 opacity-20" />
                      <p className="text-xs font-bold uppercase tracking-widest">No Active Pipelines Found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-3 border-none shadow-sm bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="font-headline text-lg text-white">System Performance & Health</CardTitle>
                <CardDescription className="text-slate-400">Core engine metrics for mfe-node-01</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Cpu className="h-3.5 w-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">CPU Load</span>
                    </div>
                    <div className="text-xl font-bold">12.4%</div>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Activity className="h-3.5 w-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Latency</span>
                    </div>
                    <div className="text-xl font-bold">4ms</div>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Globe className="h-3.5 w-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Throughput</span>
                    </div>
                    <div className="text-xl font-bold">2.4 GB/s</div>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Uptime</span>
                    </div>
                    <div className="text-xl font-bold">99.99%</div>
                  </div>
                </div>
                
                <div className="pt-2 space-y-2">
                  <Button variant="outline" className="w-full bg-transparent border-white/10 hover:bg-white/5 hover:text-white justify-between font-bold text-xs" asChild>
                    <Link href="/logs">
                      View System Logs <ArrowRight className="h-3 w-3" />
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent border-white/10 hover:bg-white/5 hover:text-white justify-between font-bold text-xs" asChild>
                    <Link href="/cli">
                      Launch CLI Console <Terminal className="h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
