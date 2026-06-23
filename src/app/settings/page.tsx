"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Save, 
  Shield, 
  Database, 
  Bell, 
  Cpu, 
  Globe, 
  ShieldCheck, 
  Activity,
  Lock,
  Zap,
  ArrowRight
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export default function SettingsPage() {
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)
  const [fipsEnabled, setFipsEnabled] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate engine config reload
    await new Promise(resolve => setTimeout(resolve, 1200))
    setIsSaving(false)
    toast({
      title: "Global Configuration Updated",
      description: "Engine runtime parameters successfully reloaded on mfe-node-01.",
    })
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <div className="flex flex-col">
            <h1 className="text-xl font-bold font-headline tracking-tight text-slate-800">Engine Control Center</h1>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Global Runtime Settings</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
             <Badge variant="outline" className="border-green-200 bg-green-50 text-green-700 gap-1.5 font-bold">
               <ShieldCheck className="h-3 w-3" /> System Verified
             </Badge>
          </div>
        </header>

        <main className="flex-1 p-8 max-w-5xl mx-auto w-full">
          <Tabs defaultValue="general" className="space-y-8">
            <TabsList className="bg-slate-100 p-1 border h-11">
              <TabsTrigger value="general" className="gap-2 font-bold text-xs uppercase tracking-wider px-6">
                <Globe className="h-3.5 w-3.5" /> General
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-2 font-bold text-xs uppercase tracking-wider px-6">
                <Shield className="h-3.5 w-3.5" /> Security
              </TabsTrigger>
              <TabsTrigger value="performance" className="gap-2 font-bold text-xs uppercase tracking-wider px-6">
                <Cpu className="h-3.5 w-3.5" /> Performance
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2 font-bold text-xs uppercase tracking-wider px-6">
                <Bell className="h-3.5 w-3.5" /> Alerts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Database className="h-4 w-4" /> Global Identification
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-slate-400">Engine Node ID</Label>
                      <Input defaultValue="mfe-node-01" className="bg-slate-50/50 font-code" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-slate-400">Deployment Environment</Label>
                      <Input defaultValue="Production - US-East" className="bg-slate-50/50 font-code" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-400">Default Persistence Path</Label>
                    <Input defaultValue="/volumes/migraflow/checkpoints" className="bg-slate-50/50 font-code" />
                    <p className="text-[10px] text-muted-foreground">All migration state snapshots will be stored here by default.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Localization</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold">Standardize UTC</Label>
                      <p className="text-xs text-slate-500">Automatically normalize all source timestamps to UTC-0 during transformation.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Encryption Standards</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 p-2 bg-blue-100 rounded-lg">
                        <Lock className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold">FIPS 140-2 Compliance</Label>
                        <p className="text-xs text-slate-500">Enforce federal-grade cryptographic modules for all in-transit data.</p>
                      </div>
                    </div>
                    <Switch checked={fipsEnabled} onCheckedChange={setFipsEnabled} />
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 opacity-80">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 p-2 bg-slate-200 rounded-lg">
                        <Shield className="h-4 w-4 text-slate-600" />
                      </div>
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold">Checkpoint Encryption (AES-256)</Label>
                        <p className="text-xs text-slate-500">Always encrypt state snapshots stored in the persistence path.</p>
                      </div>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Audit & Governance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                   <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold">Enhanced Audit Logging</Label>
                      <p className="text-xs text-slate-500">Capture detailed metadata for every record read and write operation.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance" className="space-y-6 animate-in fade-in slide-in-from-left-2">
               <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Engine Resource Allocation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-2">
                        <Zap className="h-3 w-3" /> Concurrent Threads
                      </Label>
                      <Input type="number" defaultValue="32" className="bg-slate-50/50" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-2">
                        <Activity className="h-3 w-3" /> Max Throughput (GB/s)
                      </Label>
                      <Input type="number" defaultValue="5" className="bg-slate-50/50" />
                    </div>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
                    <Activity className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-700 leading-relaxed">
                      Increasing concurrent threads beyond 64 may cause resource contention on <strong>mfe-node-01</strong>. Monitor CPU saturation closely after applying changes.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Notification Hub</CardTitle>
                  <CardDescription>Alert flow management has moved to a dedicated operations dashboard.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-10 space-y-4">
                  <div className="p-4 bg-slate-50 rounded-full">
                    <Bell className="h-8 w-8 text-primary" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-sm font-bold text-slate-900">Advanced Alert Flow Manager</p>
                    <p className="text-xs text-slate-500 max-w-[280px]">Configure multi-channel alert rules for migration failures, security events, and performance drops.</p>
                  </div>
                  <Button asChild variant="outline" className="gap-2 font-bold px-8">
                    <Link href="/notifications">
                      Open Flow Manager <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <div className="flex justify-end gap-3 pt-6 border-t mt-12">
              <Button variant="ghost" className="font-bold text-slate-500">Discard Changes</Button>
              <Button 
                onClick={handleSave} 
                className="bg-primary hover:bg-primary/90 text-white font-bold gap-2 px-10 h-11"
                disabled={isSaving}
              >
                {isSaving ? <Activity className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {isSaving ? "Updating Engine..." : "Save Configuration"}
              </Button>
            </div>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
