
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { 
  ArrowLeft, 
  Save, 
  Database, 
  Clock, 
  Loader2, 
  Zap, 
  MapPin, 
  AlertCircle,
  Info
} from "lucide-react"
import { useRouter, useParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Suspense, useState, useEffect, useMemo } from "react"
import { useFirestore, useCollection, errorEmitter, FirestorePermissionError, type SecurityRuleContext } from "@/firebase"
import { collection, query, where, updateDoc, doc, getDocs } from "firebase/firestore"
import { Badge } from "@/components/ui/badge"

function SettingsContent() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const db = useFirestore()
  
  const migrationId = params.id as string

  const [isSaving, setIsSaving] = useState(false)
  const [migrationMode, setMigrationMode] = useState("Phased (Recommended)")
  const [batchSize, setBatchSize] = useState("500")
  const [checkpointRecords, setCheckpointRecords] = useState("1000")
  const [autoCheckpointEnabled, setAutoCheckpointEnabled] = useState(true)
  const [checkpointMinutes, setCheckpointMinutes] = useState("15")

  // Fetch current settings from Firestore
  const migrationQuery = useMemo(() => {
    return query(collection(db, "migrations"), where("jobId", "==", migrationId))
  }, [db, migrationId])
  
  const { data: migrationData, loading } = useCollection(migrationQuery)
  const job = migrationData?.[0]

  useEffect(() => {
    if (job) {
      setMigrationMode(job.migrationMode || "Phased (Recommended)")
      setBatchSize((job.batchSize || 500).toString())
      setCheckpointRecords((job.checkpointIntervalRecords || 1000).toString())
      setAutoCheckpointEnabled(job.autoCheckpointEnabled ?? true)
      setCheckpointMinutes((job.checkpointIntervalMinutes || 15).toString())
    }
  }, [job])

  const handleSave = async () => {
    if (!job) return
    
    setIsSaving(true)
    
    // Find doc ID first since we queried by property
    const q = query(collection(db, "migrations"), where("jobId", "==", migrationId))
    const snapshot = await getDocs(q)
    
    if (!snapshot.empty) {
      const docRef = doc(db, "migrations", snapshot.docs[0].id)
      const updateData = {
        migrationMode: migrationMode,
        batchSize: parseInt(batchSize) || 500,
        checkpointIntervalRecords: parseInt(checkpointRecords) || 1000,
        autoCheckpointEnabled: autoCheckpointEnabled,
        checkpointIntervalMinutes: parseInt(checkpointMinutes) || 15
      }

      // Non-blocking mutation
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
        description: `Execution settings for ${migrationId} have been updated.`,
      })
      router.back()
    } else {
      setIsSaving(false)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Migration record not found.",
      })
    }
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
          <ArrowLeft className="h-4 w-4" /> Back to Console
        </Button>
        <div className="ml-auto flex items-center gap-2">
           <Badge variant="outline" className="font-bold border-slate-200 uppercase">{migrationId}</Badge>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-2xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Execution Settings</h2>
          <p className="text-slate-500 font-medium">Define engine performance and persistence rules for {job?.name || migrationId}.</p>
        </div>

        <div className="space-y-8">
          <section className="space-y-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Pipeline Configuration</h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Migration Mode</Label>
                <Input value={migrationMode} disabled className="bg-slate-50/50 font-semibold text-slate-500 border-slate-200" />
                <p className="text-[11px] text-slate-400 font-medium italic">Recommended default for ensuring data integrity.</p>
              </div>

              <div className="space-y-2 pt-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Batch Size</Label>
                <Input 
                  value={batchSize} 
                  onChange={(e) => setBatchSize(e.target.value)} 
                  className="bg-white border-slate-200 h-11"
                  placeholder="500"
                />
                <p className="text-[11px] text-primary font-bold">Suggested: 500 records per batch.</p>
              </div>

              <div className="space-y-2 pt-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Checkpoint (Records)</Label>
                <Input 
                  value={checkpointRecords} 
                  onChange={(e) => setCheckpointRecords(e.target.value)} 
                  className="bg-white border-slate-200 h-11"
                  placeholder="1000"
                />
                <p className="text-[11px] text-primary font-bold">Suggested: 1,000 records.</p>
              </div>
            </div>
          </section>

          <Separator className="bg-slate-100" />

          <section className="space-y-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Persistence strategy</h3>
            
            <Card className="border-slate-100 bg-slate-50/50 shadow-none">
              <CardContent className="pt-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Auto-Checkpointing</Label>
                    <p className="text-xs text-slate-500">Enable automatic state captures during execution.</p>
                  </div>
                  <Switch 
                    checked={autoCheckpointEnabled} 
                    onCheckedChange={setAutoCheckpointEnabled} 
                  />
                </div>

                {autoCheckpointEnabled && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <Label className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-2">
                      <Clock className="h-3 w-3" /> Time Interval (Minutes)
                    </Label>
                    <Input 
                      type="number" 
                      value={checkpointMinutes} 
                      onChange={(e) => setCheckpointMinutes(e.target.value)} 
                      className="bg-white border-slate-200"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <div className="pt-8 flex justify-end gap-3 border-t">
            <Button variant="ghost" className="font-bold text-slate-500 h-11 px-8" onClick={() => router.back()}>
              Discard Changes
            </Button>
            <Button 
              className="bg-primary hover:bg-primary/90 text-white font-bold gap-2 px-12 h-11 shadow-lg shadow-primary/20" 
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save & Apply Settings
            </Button>
          </div>
        </div>
      </main>
    </SidebarInset>
  )
}

function Separator({ className }: { className?: string }) {
  return <div className={`h-px w-full ${className}`} />
}

export default function ExecutionSettingsPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Engine Rules...</div>}>
        <SettingsContent />
      </Suspense>
    </SidebarProvider>
  )
}
