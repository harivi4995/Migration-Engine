
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ArrowLeft, Save, ShieldCheck, Database, Clock, Loader2 } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Suspense, useState, useEffect, useMemo } from "react"
import { useFirestore, useCollection, errorEmitter, FirestorePermissionError, type SecurityRuleContext } from "@/firebase"
import { collection, query, where, updateDoc, doc } from "firebase/firestore"
import { Badge } from "@/components/ui/badge"

function RulesContent() {
  const router = useRouter()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const db = useFirestore()
  
  const jobId = searchParams.get('jobId') || 'MIG-2026-001'

  const [isSaving, setIsSaving] = useState(false)
  const [isEnabled, setIsEnabled] = useState(true)
  const [records, setRecords] = useState("1000")
  const [minutes, setMinutes] = useState("15")

  // Fetch current settings from Firestore
  const migrationQuery = useMemo(() => {
    return query(collection(db, "migrations"), where("jobId", "==", jobId))
  }, [db, jobId])
  
  const { data: migrationData, loading } = useCollection(migrationQuery)
  const job = migrationData?.[0]

  useEffect(() => {
    if (job) {
      setIsEnabled(job.autoCheckpointEnabled ?? true)
      setRecords((job.checkpointIntervalRecords ?? 1000).toString())
      setMinutes((job.checkpointIntervalMinutes ?? 15).toString())
    }
  }, [job])

  const handleSave = () => {
    if (!job || !job.id) {
      toast({
        variant: "destructive",
        title: "Update Error",
        description: "Migration record context not found.",
      })
      return
    }
    
    setIsSaving(true)
    const docRef = doc(db, "migrations", job.id)
    const updateData = {
      autoCheckpointEnabled: isEnabled,
      checkpointIntervalRecords: parseInt(records) || 1000,
      checkpointIntervalMinutes: parseInt(minutes) || 15
    }

    // Non-blocking mutation leverages optimistic local cache for immediate feedback
    updateDoc(docRef, updateData)
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: updateData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSaving(false)
      });
    
    toast({
      title: "Configuration Saved",
      description: `Checkpoint rules for ${jobId} have been updated and synchronized.`,
    })
    router.back()
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
        <SidebarTrigger />
        <Button variant="ghost" className="gap-2 font-bold text-slate-500 h-9" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="ml-auto">
           <Badge variant="outline" className="font-bold border-slate-200">{jobId}</Badge>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-3xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Checkpoint Configuration</h2>
          <p className="text-slate-500 font-medium">Define automated snapshot rules and persistence strategy for {job?.name || jobId}.</p>
        </div>

        <div className="grid gap-6">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Automation Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="space-y-0.5">
                  <Label className="text-base font-bold">Auto-Checkpointing</Label>
                  <p className="text-xs text-slate-500">Automatically save state snapshots during migration execution.</p>
                </div>
                <Switch 
                  checked={isEnabled} 
                  onCheckedChange={setIsEnabled}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-400">Record Interval</Label>
                  <div className="relative">
                    <Database className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      className="pl-10 h-11 bg-white" 
                      value={records}
                      onChange={(e) => setRecords(e.target.value)}
                      placeholder="1000"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">Trigger snapshot every X records.</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-400">Time Interval (min)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      className="pl-10 h-11 bg-white" 
                      value={minutes}
                      onChange={(e) => setMinutes(e.target.value)}
                      placeholder="15"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">Trigger snapshot every X minutes.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm opacity-80">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Persistence strategy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="space-y-0.5">
                  <Label className="text-base font-bold">Cloud Synchronization</Label>
                  <p className="text-xs text-slate-500">Redundantly upload snapshots to configured S3/Azure storage.</p>
                </div>
                <Switch disabled />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="ghost" className="font-bold text-slate-500 h-11 px-6" onClick={() => router.back()}>Discard</Button>
          <Button 
            className="bg-primary hover:bg-primary/90 text-white font-bold gap-2 px-10 h-11 shadow-md shadow-primary/20" 
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save & Apply Rules
          </Button>
        </div>
      </main>
    </SidebarInset>
  )
}

export default function RulesPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Rules Configuration...</div>}>
        <RulesContent />
      </Suspense>
    </SidebarProvider>
  )
}
