"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ArrowLeft, Save, ShieldCheck, Database, Clock } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Suspense } from "react"

function RulesContent() {
  const router = useRouter()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const jobId = searchParams.get('jobId') || 'MIG-2026-001'

  const handleSave = () => {
    toast({
      title: "Configuration Saved",
      description: `Checkpoint rules for ${jobId} have been updated.`,
    })
    router.back()
  }

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm">
        <SidebarTrigger />
        <Button variant="ghost" className="gap-2 font-bold text-slate-500" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="ml-auto">
           <Badge variant="outline" className="font-bold">{jobId}</Badge>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-3xl mx-auto w-full space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-black tracking-tight">Checkpoint Configuration</h2>
          <p className="text-slate-500 font-medium">Define automated snapshot rules and persistence strategy.</p>
        </div>

        <div className="grid gap-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Automation Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base font-bold">Auto-Checkpointing</Label>
                  <p className="text-xs text-slate-500">Automatically save state during migration execution.</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-400">Record Interval</Label>
                  <div className="relative">
                    <Database className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input className="pl-10" defaultValue="1000" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-400">Time Interval (min)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input className="pl-10" defaultValue="15" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Storage & Security</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base font-bold">AES-256 Encryption</Label>
                  <p className="text-xs text-slate-500">Encrypt checkpoint files at rest in the output directory.</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base font-bold">Cloud Synchronization</Label>
                  <p className="text-xs text-slate-500">Upload snapshots to centralized S3/Azure storage.</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" className="font-bold text-slate-500" onClick={() => router.back()}>Discard</Button>
          <Button className="bg-primary hover:bg-primary/90 text-white font-bold gap-2 px-8" onClick={handleSave}>
            <Save className="h-4 w-4" /> Save Configuration
          </Button>
        </div>
      </main>
    </SidebarInset>
  )
}

import { Badge } from "@/components/ui/badge"

export default function RulesPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Rules...</div>}>
        <RulesContent />
      </Suspense>
    </SidebarProvider>
  )
}
