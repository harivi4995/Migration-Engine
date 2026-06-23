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
  ArrowRight,
  Plus,
  Mail,
  MessageSquare,
  Webhook,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Settings2
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter,
  DialogTrigger
} from "@/components/ui/dialog"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

const eventTypes = [
  { id: "MIGRATION_FAILED", label: "Migration Job Failed", icon: AlertCircle, color: "text-red-500" },
  { id: "MIGRATION_COMPLETED", label: "Migration Job Completed", icon: CheckCircle2, color: "text-green-500" },
  { id: "THROUGHPUT_DROP", label: "Throughput Drop Detected", icon: Activity, color: "text-amber-500" },
  { id: "SECURITY_BREACH", label: "Security Verification Failure", icon: ShieldAlert, color: "text-red-600" },
]

const channelTypes = [
  { id: "EMAIL", label: "Corporate Email", icon: Mail },
  { id: "SLACK", label: "Slack Channel", icon: MessageSquare },
  { id: "WEBHOOK", label: "External Webhook", icon: Webhook },
]

export default function SettingsPage() {
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)

  // Alert Flow Management State
  const [flows, setFlows] = useState([
    { 
      id: "FLW-001", 
      name: "Emergency Failure Alert", 
      event: "MIGRATION_FAILED", 
      channel: "EMAIL", 
      recipient: "ops-team@company.com", 
      active: true 
    },
    { 
      id: "FLW-002", 
      name: "Throughput Monitor", 
      event: "THROUGHPUT_DROP", 
      channel: "SLACK", 
      recipient: "#engine-alerts", 
      active: true 
    },
  ])

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newFlow, setNewFlow] = useState({
    name: "",
    event: "MIGRATION_FAILED",
    channel: "EMAIL",
    recipient: ""
  })

  const handleCreateFlow = () => {
    if (!newFlow.name || !newFlow.recipient) {
      toast({
        variant: "destructive",
        title: "Configuration Error",
        description: "Please provide a flow name and a valid recipient."
      })
      return
    }

    const flow = {
      ...newFlow,
      id: `FLW-00${flows.length + 1}`,
      active: true
    }

    setFlows([...flows, flow])
    setIsCreateOpen(false)
    setNewFlow({ name: "", event: "MIGRATION_FAILED", channel: "EMAIL", recipient: "" })
    
    toast({
      title: "Flow Created Successfully",
      description: `Alert flow '${flow.name}' is now monitoring for system events.`
    })
  }

  const toggleFlow = (id: string) => {
    setFlows(flows.map(f => f.id === id ? { ...f, active: !f.active } : f))
  }

  const deleteFlow = (id: string) => {
    setFlows(flows.filter(f => f.id !== id))
    toast({
      variant: "destructive",
      title: "Flow Deleted",
      description: "The notification rule has been permanently removed from the engine."
    })
  }

  const handleSaveSettings = async () => {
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
                        <Label className="text-sm font-bold">In-Transit Encryption</Label>
                        <p className="text-xs text-slate-500">Enforce industrial-grade cryptographic modules for all data in motion.</p>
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

            <TabsContent value="notifications" className="space-y-8 animate-in fade-in slide-in-from-left-2">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Alert Flows & Automations</h3>
                  <p className="text-sm text-slate-500">Configure multi-channel alert rules for engine events and operational status.</p>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary/90 text-white font-bold gap-2">
                      <Plus className="h-4 w-4" /> Create Alert Flow
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle className="font-headline font-black text-xl uppercase tracking-tight">Provision Alert Flow</DialogTitle>
                      <DialogDescription>
                        Define a new automation rule for engine events and required actions.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-slate-400">Flow Description</Label>
                        <Input 
                          placeholder="e.g. Critical Node Failure Notify" 
                          value={newFlow.name}
                          onChange={(e) => setNewFlow({ ...newFlow, name: e.target.value })}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-400">Trigger Event</Label>
                          <Select value={newFlow.event} onValueChange={(val) => setNewFlow({ ...newFlow, event: val })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {eventTypes.map(ev => (
                                <SelectItem key={ev.id} value={ev.id}>
                                  <div className="flex items-center gap-2">
                                    <ev.icon className={cn("h-3.5 w-3.5", ev.color)} />
                                    <span className="text-xs">{ev.label}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-400">Notification Channel</Label>
                          <Select value={newFlow.channel} onValueChange={(val) => setNewFlow({ ...newFlow, channel: val })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {channelTypes.map(ch => (
                                <SelectItem key={ch.id} value={ch.id}>
                                  <div className="flex items-center gap-2">
                                    <ch.icon className="h-3.5 w-3.5 text-slate-500" />
                                    <span className="text-xs">{ch.label}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-slate-400">Recipient / Endpoint Address</Label>
                        <div className="relative">
                          <Input 
                            placeholder={newFlow.channel === 'EMAIL' ? 'ops@company.com' : newFlow.channel === 'SLACK' ? '#alerts-channel' : 'https://api.webhook.com/v1'} 
                            className="font-code text-xs"
                            value={newFlow.recipient}
                            onChange={(e) => setNewFlow({ ...newFlow, recipient: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Discard</Button>
                      <Button className="bg-primary hover:bg-primary/90 text-white font-bold px-8" onClick={handleCreateFlow}>
                        Activate Flow
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-slate-900 border-none shadow-xl text-white">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-400">Global Alert State</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-accent" />
                        <span className="text-2xl font-black">OPERATIONAL</span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-accent" style={{ width: '100%' }} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-white">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-500">Alerts Processed (24h)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-slate-900">42</div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Total notifications delivered</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-white">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-500">Active Flow Count</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-primary">{flows.filter(f => f.active).length}</div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Monitoring live migrations</p>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {flows.map((flow) => {
                  const event = eventTypes.find(e => e.id === flow.event)
                  const channel = channelTypes.find(c => c.id === flow.channel)

                  return (
                    <Card key={flow.id} className={cn(
                      "border-none shadow-sm transition-all duration-300",
                      !flow.active && "opacity-60 grayscale"
                    )}>
                      <CardContent className="p-0">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "h-12 w-12 rounded-xl flex items-center justify-center border",
                              flow.active ? "bg-slate-50 border-slate-100" : "bg-slate-100 border-slate-200"
                            )}>
                              {event && <event.icon className={cn("h-6 w-6", flow.active ? event.color : "text-slate-400")} />}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-bold text-slate-900">{flow.name}</h3>
                                <Badge variant="outline" className="text-[9px] font-bold bg-slate-50">{flow.id}</Badge>
                              </div>
                              <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                                <span className="flex items-center gap-1.5">
                                  <Zap className="h-3 w-3" /> If {event?.label}
                                </span>
                                <span className="text-slate-200">|</span>
                                <span className="flex items-center gap-1.5">
                                  {channel && <channel.icon className="h-3 w-3" />} Send to {flow.recipient}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-6 pr-2">
                            <div className="flex items-center gap-3 border-r pr-6 border-slate-100">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                {flow.active ? "Monitoring" : "Disabled"}
                              </span>
                              <Switch checked={flow.active} onCheckedChange={() => toggleFlow(flow.id)} />
                            </div>
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-9 w-9 text-slate-400 hover:text-destructive transition-colors"
                                onClick={() => deleteFlow(flow.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>

            <div className="flex justify-end gap-3 pt-6 border-t mt-12">
              <Button variant="ghost" className="font-bold text-slate-500">Discard Changes</Button>
              <Button 
                onClick={handleSaveSettings} 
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
