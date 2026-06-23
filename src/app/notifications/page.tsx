"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Bell, 
  Plus, 
  Zap, 
  Mail, 
  MessageSquare, 
  Webhook, 
  Settings2, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  MoreVertical,
  Activity,
  ShieldAlert
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter,
  DialogTrigger
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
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

export default function NotificationsPage() {
  const { toast } = useToast()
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

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight text-slate-800">Alert Flows & Notifications</h1>
          <div className="ml-auto">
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
                    <p className="text-[10px] text-slate-400 font-medium">Verified by FIPS 140-2 encryption protocols.</p>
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
        </header>
        
        <main className="flex-1 p-8 space-y-8 max-w-6xl mx-auto w-full">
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
                  <Badge variant="outline" className="text-[10px] border-accent text-accent">99.9% Reliable</Badge>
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
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 px-1">
              <Settings2 className="h-4 w-4" /> Configured Alert Rules
            </h2>
            
            <div className="grid grid-cols-1 gap-4">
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
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-primary transition-colors">
                              <Settings2 className="h-4 w-4" />
                            </Button>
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
          </div>

          <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 space-y-4">
             <div className="h-12 w-12 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400">
               <Bell className="h-6 w-6" />
             </div>
             <div className="text-center space-y-1">
               <h4 className="font-bold text-slate-900">Configure Global Webhooks</h4>
               <p className="text-xs text-slate-500 max-w-[320px]">Integration with third-party observability platforms like Datadog, New Relic, or custom internal APIs.</p>
             </div>
             <Button variant="outline" className="font-bold text-xs uppercase tracking-widest px-8">Advanced Integration Settings</Button>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
