"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { History, Play, CheckCircle2, Loader2, ArrowLeft } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState, useEffect } from "react"

function ResumeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const jobId = searchParams.get('jobId') || 'MIG-2026-001'
  const checkpointId = searchParams.get('checkpointId') || 'CP-004'
  
  const [status, setStatus] = useState<'idle' | 'preparing' | 'resuming' | 'success'>('idle')
  const [progress, setProgress] = useState(0)

  const startResumption = () => {
    setStatus('preparing')
    setTimeout(() => {
      setStatus('resuming')
    }, 1500)
  }

  useEffect(() => {
    if (status === 'resuming') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            setStatus('success')
            return 100
          }
          return prev + 5
        })
      }, 100)
      return () => clearInterval(interval)
    }
  }, [status])

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm">
        <SidebarTrigger />
        <Button variant="ghost" className="gap-2 font-bold text-slate-500" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
      </header>

      <main className="flex-1 p-8 max-w-3xl mx-auto w-full flex flex-col items-center justify-center text-center space-y-10">
        <div className="space-y-4">
          <div className="inline-flex p-4 rounded-full bg-indigo-50 text-indigo-500">
            <History className="h-10 w-10" />
          </div>
          <h2 className="text-3xl font-black tracking-tight">Resume Pipeline State</h2>
          <p className="text-slate-500 font-medium max-w-md mx-auto">
            You are about to restore the migration context from <Badge className="bg-indigo-500">{checkpointId}</Badge> for migration <Badge variant="outline">{jobId}</Badge>.
          </p>
        </div>

        <div className="w-full max-w-md space-y-8 bg-slate-50 p-8 rounded-2xl border border-slate-100">
          {status === 'idle' && (
            <div className="space-y-6">
              <div className="text-left space-y-3">
                <div className="flex justify-between text-xs font-bold uppercase text-slate-400">
                  <span>Restore Point</span>
                  <span className="text-slate-900">{checkpointId}</span>
                </div>
                <div className="flex justify-between text-xs font-bold uppercase text-slate-400">
                  <span>Record Offset</span>
                  <span className="text-slate-900">12,000</span>
                </div>
                <div className="flex justify-between text-xs font-bold uppercase text-slate-400">
                  <span>Pipeline Phase</span>
                  <span className="text-slate-900">Transformation</span>
                </div>
              </div>
              <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-6 gap-2" onClick={startResumption}>
                <Play className="h-4 w-4" /> Initialize Resumption
              </Button>
            </div>
          )}

          {(status === 'preparing' || status === 'resuming') && (
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <span className="text-sm font-bold text-slate-700">
                  {status === 'preparing' ? 'Verifying Snapshots...' : 'Restoring Pipeline State...'}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-[10px] font-bold text-slate-400 uppercase">Synchronizing local cache with target environment</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6 animate-in zoom-in-95 duration-500">
              <div className="flex flex-col items-center gap-3">
                <CheckCircle2 className="h-12 w-12 text-teal-500" />
                <span className="text-lg font-bold text-slate-900 text-teal-500">State Restored Successfully</span>
              </div>
              <Button className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-6" onClick={() => router.push(`/migrations/${jobId}`)}>
                Go to Execution Console
              </Button>
            </div>
          )}
        </div>
      </main>
    </SidebarInset>
  )
}

export default function ResumePage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Resumption...</div>}>
        <ResumeContent />
      </Suspense>
    </SidebarProvider>
  )
}
