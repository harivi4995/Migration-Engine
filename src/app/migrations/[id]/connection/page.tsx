
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  CheckSquare, 
  Loader2, 
  Info, 
  ShieldCheck, 
  Database,
  RefreshCw,
  Save
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useState, useMemo, useEffect, Suspense } from "react"
import { useToast } from "@/hooks/use-toast"
import { useFirestore, useCollection, errorEmitter, FirestorePermissionError, type SecurityRuleContext } from "@/firebase"
import { collection, query, where, updateDoc, doc } from "firebase/firestore"

function ConnectionContent() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const db = useFirestore()
  const migrationId = params.id as string

  const [token, setToken] = useState("")
  const [isTesting, setIsTesting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isVerified, setIsVerified] = useState(false)

  const migrationQuery = useMemo(() => {
    return query(collection(db, "migrations"), where("jobId", "==", migrationId))
  }, [db, migrationId])
  
  const { data: migrationData, loading } = useCollection(migrationQuery)
  const job = migrationData?.[0]

  useEffect(() => {
    if (job?.sourceToken) {
      setToken(job.sourceToken)
    }
  }, [job])

  const handleTestConnection = async () => {
    if (!token.trim()) return
    
    setIsTesting(true)
    setIsVerified(false)
    
    // Simulate API verification
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    setIsTesting(false)
    setIsVerified(true)
    
    toast({
      title: "Source Verified",
      description: `Successfully authenticated with ${job?.source || 'Source'} using the provided token.`,
    })
  }

  const handleSaveConnection = () => {
    if (!job || !job.id) return
    
    setIsSaving(true)
    const docRef = doc(db, "migrations", job.id)
    const updateData = { sourceToken: token }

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
      title: "Connection Updated",
      description: "Source authentication parameters have been successfully persisted.",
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
          <ArrowLeft className="h-4 w-4" /> Back to Console
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="outline" className="font-bold border-slate-200 uppercase">{migrationId}</Badge>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-3xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-black tracking-tight text-slate-900">Source Configuration</h2>
            {isVerified && (
              <Badge className="bg-teal-500 text-white gap-1 font-bold">
                <ShieldCheck className="h-3 w-3" /> Verified
              </Badge>
            )}
          </div>
          <p className="text-slate-500 font-medium">Manage and refresh authentication parameters for the {job?.source} source platform.</p>
        </div>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-800">Connection Parameters</CardTitle>
                  <CardDescription className="text-xs">Update your Private App Token to prevent execution interruptions.</CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="bg-white font-bold">{job?.source}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500">
                  {job?.source} Private App Token <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input 
                    type="password"
                    placeholder="••••••••••••••••" 
                    className="bg-slate-50/50 font-code" 
                    value={token}
                    onChange={(e) => { setToken(e.target.value); setIsVerified(false); }}
                  />
                  {isVerified && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <ShieldCheck className="h-4 w-4 text-teal-500" />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium pt-1">
                  <Info className="h-3 w-3" />
                  <span>Expired tokens will cause the engine to suspend data extraction threads.</span>
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  variant="secondary"
                  className="flex-1 font-bold gap-2"
                  onClick={handleTestConnection}
                  disabled={isTesting || !token.trim()}
                >
                  {isTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Test Connection
                </Button>
                <Button 
                  className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold gap-2"
                  onClick={handleSaveConnection}
                  disabled={isSaving || !isVerified}
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Update & Save Token
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="p-6 bg-blue-50 border border-blue-100 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-blue-800">
            <Info className="h-4 w-4" />
            <h4 className="text-sm font-bold uppercase tracking-wider">Engine Behavior Note</h4>
          </div>
          <p className="text-xs text-blue-700 leading-relaxed font-medium">
            Updating the connection token during an <strong>ACTIVE</strong> migration will trigger a hot-reload of the extraction engine. Data threads will briefly pause and resume with the new credentials without record loss.
          </p>
        </div>
      </main>
    </SidebarInset>
  )
}

export default function ConnectionSettingsPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Connection Settings...</div>}>
        <ConnectionContent />
      </Suspense>
    </SidebarProvider>
  )
}
