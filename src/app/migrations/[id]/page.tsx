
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
  MapPin,
  Clock,
  Loader2,
  FileCheck,
  RotateCcw,
  CalendarDays,
  Settings2,
  Settings
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useState, useEffect, useMemo } from "react"
import { useToast } from "@/hooks/use-toast"
import { RouteDisplay } from "../page"
import { useFirestore, useCollection, errorEmitter, FirestorePermissionError, type SecurityRuleContext } from "@/firebase"
import { collection, query, where, updateDoc, doc, getDocs } from "firebase/firestore"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function ExecutionPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const db = useFirestore()
  const migrationId = params.id as string

  // Fetch the specific migration job from Firestore
  const migrationQuery = useMemo(() => {
    return query(collection(db, "migrations"), where("jobId", "==", migrationId))
  }, [db, migrationId])
  
  const { data: migrationData, loading } = useCollection(migrationQuery)
  const job = migrationData?.[0]

  const [isPaused, setIsPaused] = useState(false)
  const [internalProgress, setInternalProgress] = useState(0)
  const [processedCount, setProcessedCount] = useState(0)
  const [showScheduleWarning, setShowScheduleWarning] = useState(false)

  // Initialize progress based on status
  useEffect(() => {
    if (job) {
      if (job.status === 'Completed') {
        setInternalProgress(100)
        const countMatch = job.items?.match(/([\d,]+)/)
        setProcessedCount(countMatch ? parseInt(countMatch[1].replace(/,/g, ''), 10) : 12430)
      } else if (job.status === 'Active') {
        setInternalProgress(65)
        setProcessedCount(12430)
      } else {
        setInternalProgress(0)
        setProcessedCount(0)
      }
    }
  }, [job])

  // Simulate live data updates for Active state
  useEffect(() => {
    if (job?.status !== 'Active' || isPaused) return

    const interval = setInterval(() => {
      setInternalProgress(prev => Math.min(prev + 0.1, 99.9))
      setProcessedCount(prev => prev + Math.floor(Math.random() * 5))
    }, 2000)

    return () => clearInterval(interval)
  }, [isPaused, job?.status])

  const updateJobStatus = async (newStatus: string) => {
    if (!job) return
    
    // Find doc ID first since we queried by property
    const q = query(collection(db, "migrations"), where("jobId", "==", migrationId))
    const snapshot = await getDocs(q)
    if (!snapshot.empty) {
      const docRef = doc(db, "migrations", snapshot.docs[0].id)
      const updateData = { status: newStatus };
      
      // Update Firestore optimistically
      updateDoc(docRef, updateData)
        .catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: updateData
          } satisfies SecurityRuleContext);
          errorEmitter.emit('permission-error', permissionError);
        });

      toast({
        title: `Engine Status: ${newStatus}`,
        description: `Migration ${migrationId} has transitioned to ${newStatus} state.`,
      })
    }
  }

  const handleStartAttempt = () => {
    if (!job) return

    const now = new Date();
    if (job.scheduledAt && new Date(job.scheduledAt) > now) {
      setShowScheduleWarning(true)
    } else {
      updateJobStatus('Active')
    }
  }

  const confirmEarlyStart = () => {
    setShowScheduleWarning(false)
    updateJobStatus('Active')
  }

  const handleAbort = () => {
    toast({
      variant: "destructive",
      title: "Confirm Abort",
      description: "This will terminate all active threads. This action is logged.",
      action: (
        <Button variant="destructive" size="sm" onClick={() => updateJobStatus('Failed')}>
          Confirm Abort
        </Button>
      ),
    })
  }

  const handlePauseToggle = () => {
    setIsPaused(!isPaused)
    toast({
      title: isPaused ? "Pipeline Resumed" : "Pipeline Paused",
      description: `Data flow for ${migrationId} has been ${isPaused ? 'restored' : 'suspended'}.`,
    })
  }

  const entityTotals = [
    { label: "Email Templates", count: job?.status === 'Completed' ? 200 : (job?.status === 'Scheduled' ? 0 : 125), total: 200 },
    { label: "Landing Pages", count: job?.status === 'Completed' ? 30 : (job?.status === 'Scheduled' ? 0 : 22), total: 30 },
    { label: "Forms", count: job?.status === 'Completed' ? 12 : (job?.status === 'Scheduled' ? 0 : 12), total: 12 },
    { label: "Email Campaigns", count: job?.status === 'Completed' ? 45 : (job?.status === 'Scheduled' ? 0 : 30), total: 45 },
    { label: "Workflows", count: job?.status === 'Completed' ? 88 : (job?.status === 'Scheduled' ? 0 : 60), total: 88 },
    { label: "Custom Properties", count: job?.status === 'Completed' ? 150 : (job?.status === 'Scheduled' ? 0 : 100), total: 150 },
  ]

  const phases = [
    { label: "Source Authentication", progress: job?.status === 'Scheduled' ? 0 : 100, status: job?.status === 'Scheduled' ? "pending" : "completed" },
    { label: "Data Extraction", progress: job?.status === 'Scheduled' ? 0 : 100, status: job?.status === 'Scheduled' ? "pending" : "completed" },
    { label: "Validation & Scrubbing", progress: job?.status === 'Scheduled' ? 0 : 100, status: job?.status === 'Scheduled' ? "pending" : "completed" },
    { 
      label: "Schema Transformation", 
      progress: job?.status === 'Completed' ? 100 : (job?.status === 'Active' ? (isPaused ? 65 : 72) : 0), 
      status: job?.status === 'Completed' ? "completed" : (job?.status === 'Active' ? (isPaused ? "paused" : "active") : "pending") 
    },
    { label: "Loading to Target", progress: job?.status === 'Completed' ? 100 : 0, status: job?.status === 'Completed' ? "completed" : "pending" },
    { label: "Cleanup & Finalization", progress: job?.status === 'Completed' ? 100 : 0, status: job?.status === 'Completed' ? "completed" : "pending" },
  ]

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!job) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 gap-4">
        <AlertCircle className="h-12 w-12 text-slate-300" />
        <h2 className="text-xl font-bold">Migration Not Found</h2>
        <Button onClick={() => router.push('/migrations')}>Return to Dashboard</Button>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-slate-400" />
            <div className="flex flex-col">
              <h1 className="text-sm font-bold font-headline tracking-tight text-slate-800 uppercase">Engine Console</h1>
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{job.name}</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${
              job.status === 'Completed' ? 'bg-teal-50 border-teal-100' : 
              job.status === 'Active' ? 'bg-red-50 border-red-100' : 'bg-slate-50 border-slate-100'
            }`}>
              <span className={`h-2 w-2 rounded-full ${
                job.status === 'Completed' ? 'bg-teal-500' : 
                job.status === 'Active' ? (isPaused ? 'bg-amber-500' : 'bg-red-500 animate-pulse') : 'bg-slate-400'
              }`} />
              <span className={`text-[10px] font-black uppercase tracking-tighter ${
                job.status === 'Completed' ? 'text-teal-600' : 
                job.status === 'Active' ? (isPaused ? 'text-amber-600' : 'text-red-600') : 'text-slate-600'
              }`}>
                {job.status.toUpperCase()}: {migrationId}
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
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  {job.status === 'Completed' ? 'Migration Finalized' : (job.status === 'Scheduled' ? 'Pending Execution' : 'Live Execution')}
                </h2>
                <RouteDisplay source={job.source} target={job.target} />
              </div>
              <div className="flex gap-2">
                {job.status === 'Scheduled' && (
                  <>
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white gap-2 font-bold px-8 shadow-md" onClick={handleStartAttempt}>
                      <Play className="h-4 w-4 fill-current" /> Initialize Engine
                    </Button>
                    <Button variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/5 font-bold px-6" onClick={handleAbort}>
                      Abort Job
                    </Button>
                  </>
                )}
                {job.status === 'Active' && (
                  <>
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
                  </>
                )}
                {job.status === 'Completed' && (
                  <Button variant="secondary" className="gap-2 font-bold px-6" onClick={() => router.push('/reports')}>
                    <Activity className="h-4 w-4" /> View Final Analytics
                  </Button>
                )}
                <Button variant="secondary" className="gap-2 font-bold px-6" onClick={() => router.push(`/migrations/${migrationId}/settings`)}>
                  <Settings className="h-4 w-4" /> Execution Settings
                </Button>
                <Button variant="secondary" className="gap-2 font-bold px-6" onClick={() => router.push(`/migrations/${migrationId}/connection`)}>
                  <Settings2 className="h-4 w-4" /> Edit Connection
                </Button>
                <Button variant="secondary" className="gap-2 font-bold px-6" onClick={() => router.push(`/checkpoints?jobId=${migrationId}`)}>
                  <MapPin className="h-4 w-4" /> Checkpoints
                </Button>
                <Button variant="secondary" className="gap-2 font-bold px-6" onClick={() => router.push(`/migrations/${migrationId}/audit`)}>
                  <Eye className="h-4 w-4" /> Record Audit
                </Button>
              </div>
            </div>

            {job.status === 'Completed' ? (
              <div className="bg-teal-50 border border-teal-100 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 animate-in zoom-in-95 duration-500">
                <div className="h-16 w-16 bg-teal-500 rounded-full flex items-center justify-center text-white shadow-xl shadow-teal-500/20">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-teal-900">Migration Successfully Synchronized</h3>
                  <p className="text-sm text-teal-700 font-medium max-w-md">All data threads have been terminated. The target platform has been verified and state persistence is confirmed.</p>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button className="bg-teal-600 hover:bg-teal-700 font-bold px-8">Download Manifest</Button>
                  <Button variant="outline" className="border-teal-200 text-teal-700 hover:bg-teal-100 font-bold" onClick={() => router.push('/migrations')}>Back to Dashboard</Button>
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="grid grid-cols-4 gap-8">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Current Phase</span>
                    <span className="text-base font-bold text-slate-900">{job.status === 'Scheduled' ? 'Ready for Auth' : 'Transformation'}</span>
                  </div>
                  <div className="flex flex-col gap-1 border-l pl-8">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Scheduled At</span>
                    <span className="text-base font-bold text-slate-900">
                      {job.scheduledAt ? new Date(job.scheduledAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : new Date(job.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 border-l pl-8">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Duration</span>
                    <span className="text-base font-bold text-slate-900">{job.status === 'Scheduled' ? '--' : '32 min'}</span>
                  </div>
                  <div className="flex flex-col gap-1 border-l pl-8">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Estimated Completion</span>
                    <span className="text-base font-bold text-slate-900">{job.status === 'Scheduled' ? 'TBD' : '~08 min'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden">
              <CardHeader className="bg-white border-b pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Sync Pipeline Progress</CardTitle>
                  <span className={`text-2xl font-black ${job.status === 'Completed' ? 'text-teal-600' : 'text-primary'}`}>{internalProgress.toFixed(1)}%</span>
                </div>
                <Progress value={internalProgress} className={`h-3 bg-slate-100 rounded-full ${
                  job.status === 'Completed' ? '[&>div]:bg-teal-500' : 
                  (isPaused ? '[&>div]:bg-amber-500' : '[&>div]:bg-primary')
                }`} />
              </CardHeader>
              <CardContent className="p-8 space-y-8 bg-white">
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { label: "Processed", value: processedCount.toLocaleString(), icon: Database },
                    { label: "Succeeded", value: job.status === 'Completed' ? processedCount.toLocaleString() : (processedCount > 69 ? (processedCount - 69).toLocaleString() : "0"), icon: CheckCircle2, color: "text-green-600" },
                    { label: "Failed", value: job.status === 'Completed' ? "0" : (job.status === 'Scheduled' ? "0" : "69"), icon: AlertCircle, color: "text-red-600" },
                    { label: "Throughput", value: job.status === 'Active' && !isPaused ? "2.4 GB/s" : "0.0 GB/s", icon: Activity },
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
              <Card className={`border-none shadow-sm text-white ${job.status === 'Completed' ? 'bg-teal-900' : 'bg-slate-900'}`}>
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
                          className={`h-full ${job.status === 'Completed' ? 'bg-teal-500' : 'bg-primary'}`}
                          style={{ width: `${(entity.count / entity.total) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-500">Processing Stream</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-50 font-code text-[10px]">
                    {job.status === 'Scheduled' ? (
                      <div className="p-8 text-center text-slate-400 font-medium italic">
                        No processing activity detected. Awaiting initialization.
                      </div>
                    ) : (
                      [
                        { id: "EM-2201", name: "Monthly Newsletter", status: "SUCCESS" },
                        { id: "WF-0912", name: "Onboarding Flow", status: "SUCCESS" },
                        { id: "CP-4402", name: "Summer Promo 26", status: "SUCCESS" },
                        { id: "PR-1120", name: "Global Price Index", status: job.status === 'Completed' ? 'SUCCESS' : 'FAIL', error: job.status === 'Completed' ? null : "Missing Key" },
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
                      ))
                    )}
                  </div>
                  {job.status !== 'Scheduled' && (
                    <div className="p-4 text-center border-t">
                      <Button variant="ghost" style={{ fontSize: '10px' }} className="font-bold text-primary gap-1 uppercase tracking-widest" onClick={() => router.push(`/migrations/${migrationId}/audit`)}>
                        Full Record Audit <ArrowRight className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        <AlertDialog open={showScheduleWarning} onOpenChange={setShowScheduleWarning}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-amber-500" />
                Early Execution Warning
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-4">
                <p>
                  This migration is currently scheduled to start on:
                  <strong className="block text-slate-900 mt-1">
                    {job.scheduledAt && new Date(job.scheduledAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}
                  </strong>
                </p>
                <p className="bg-amber-50 p-3 rounded-lg border border-amber-100 text-amber-800 text-xs font-medium">
                  Initializing the engine before the scheduled window may impact bandwidth allocations and synchronization priority.
                </p>
                <p>Are you sure you want to bypass the schedule and start the engine now?</p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="font-bold">Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmEarlyStart} className="bg-primary hover:bg-primary/90 font-bold">
                Initialize Early
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
