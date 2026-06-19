"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, RotateCcw, ShieldAlert, ArrowLeft, Loader2 } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import { useToast } from "@/hooks/use-toast"

function RollbackContent() {
  const router = useRouter()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const jobId = searchParams.get('jobId') || 'MIG-2026-001'
  
  const [isRollingBack, setIsRollingBack] = useState(false)

  const handleRollback = async () => {
    setIsRollingBack(true)
    // Simulated rollback process
    await new Promise(resolve => setTimeout(resolve, 3000))
    setIsRollingBack(false)
    toast({
      variant: "destructive",
      title: "Rollback Complete",
      description: `Migration ${jobId} has been reverted to the last stable checkpoint.`,
    })
    router.push('/migrations')
  }

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm">
        <SidebarTrigger />
        <Button variant="ghost" className="gap-2 font-bold text-slate-500" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
      </header>

      <main className="flex-1 p-8 max-w-3xl mx-auto w-full flex flex-col items-center justify-center text-center space-y-12">
        <div className="space-y-4">
          <div className="inline-flex p-4 rounded-full bg-red-50 text-red-500 ring-8 ring-red-50/50">
            <ShieldAlert className="h-10 w-10" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Emergency Rollback</h2>
          <p className="text-slate-500 font-medium max-w-md mx-auto">
            This action will truncate current in-flight data and revert the migration <Badge variant="destructive">{jobId}</Badge> to its previous verified state.
          </p>
        </div>

        <div className="w-full max-w-md bg-white border-2 border-red-100 rounded-2xl p-8 space-y-8 shadow-xl shadow-red-500/5">
          <div className="p-4 bg-red-50 rounded-xl flex gap-3 text-left border border-red-100">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-xs font-bold text-red-700 uppercase">Warning: Irreversible Action</span>
              <p className="text-[11px] text-red-600 leading-relaxed font-medium">
                Rolling back will purge all records processed since the last checkpoint (offset: 12,000). Ensure target database backups are verified before proceeding.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Button 
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-8 gap-3 text-lg shadow-lg shadow-red-200"
              onClick={handleRollback}
              disabled={isRollingBack}
            >
              {isRollingBack ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Rolling Back State...
                </>
              ) : (
                <>
                  <RotateCcw className="h-5 w-5" />
                  Confirm System Rollback
                </>
              )}
            </Button>
            <Button 
              variant="ghost" 
              className="w-full font-bold text-slate-400 hover:text-slate-600"
              onClick={() => router.back()}
              disabled={isRollingBack}
            >
              Cancel and Return
            </Button>
          </div>
        </div>

        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
          Security context verified by admin_root
        </div>
      </main>
    </SidebarInset>
  )
}

export default function RollbackPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Rollback...</div>}>
        <RollbackContent />
      </Suspense>
    </SidebarProvider>
  )
}
