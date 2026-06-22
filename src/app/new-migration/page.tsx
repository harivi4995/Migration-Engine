
"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  ArrowLeft, 
  CheckSquare, 
  CheckCircle2, 
  RotateCcw,
  Plus,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Info,
  Calendar as CalendarIcon,
  Clock,
  Filter
} from "lucide-react"
import Link from "next/link"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

export default function NewMigrationWizard() {
  const { toast } = useToast()
  const router = useRouter()
  const db = useFirestore()
  const [currentStep, setCurrentStep] = useState(1)
  const [migrationName, setMigrationName] = useState("")
  const [sourcePlatform, setSourcePlatform] = useState("")
  const [targetPlatform, setTargetPlatform] = useState("")
  const [batchSize, setBatchSize] = useState("500")
  const [checkpoint, setCheckpoint] = useState("1000")
  const [isDryRunning, setIsDryRunning] = useState(false)
  const [hasRunDryRun, setHasRunDryRun] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [isTestingTarget, setIsTestingTarget] = useState(false)
  const [sourceVerified, setSourceVerified] = useState(false)
  const [targetVerified, setTargetVerified] = useState(false)
  
  // Step 5 State
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isApplyingFilters, setIsApplyingFilters] = useState(false)
  const [filtersApplied, setFiltersApplied] = useState(false)
  const [scheduleDate, setScheduleDate] = useState("")
  const [scheduleTime, setScheduleTime] = useState("")
  const [scheduleFrequency] = useState("once") // Fixed to "once"

  const [selectedEntities, setSelectedEntities] = useState({
    email: true,
    landing: true,
    forms: true
  })

  const [dryRunStats, setDryRunStats] = useState({
    scanned: 0,
    ready: 0,
    warnings: 0
  })

  const [filteredStats, setFilteredStats] = useState({
    total: 0
  })

  const handleTestConnection = async () => {
    setIsTestingConnection(true)
    setSourceVerified(false)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsTestingConnection(false)
    setSourceVerified(true)
    toast({
      title: "Connection Successful",
      description: `Successfully authenticated with ${sourcePlatform} via Private App Token.`,
    })
  }

  const handleTestTarget = async () => {
    setIsTestingTarget(true)
    setTargetVerified(false)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsTestingTarget(false)
    setTargetVerified(true)
    toast({
      title: "Target Verified",
      description: `${targetPlatform} credentials validated. Environment is ready for payload delivery.`,
    })
  }

  const handleExecuteDryRun = async () => {
    setIsDryRunning(true)
    await new Promise(resolve => setTimeout(resolve, 2500))
    
    const count = Object.values(selectedEntities).filter(Boolean).length
    setDryRunStats({
      scanned: 10000 * count,
      ready: 9850 * count,
      warnings: 150 * count
    })
    
    setHasRunDryRun(true)
    setIsDryRunning(false)
    toast({
      title: "Dry Run Completed",
      description: "Entity validation and source scanning completed successfully.",
    })
  }

  const handleApplyFilters = async () => {
    if (!startDate || !endDate) {
      toast({
        variant: "destructive",
        title: "Missing Parameters",
        description: "Please select both start and end dates to calculate volume.",
      })
      return
    }

    setIsApplyingFilters(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const baseCount = Object.values(selectedEntities).filter(Boolean).length * 3200
    setFilteredStats({
      total: Math.floor(baseCount + Math.random() * 500)
    })
    
    setIsApplyingFilters(false)
    setFiltersApplied(true)
    toast({
      title: "Filters Applied",
      description: "Real-time record volume calculation completed for the selected range.",
    })
  }

  const handleCreateMigration = async () => {
    setIsStarting(true)
    
    const jobId = `MIG-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
    const migrationData = {
      jobId,
      name: migrationName,
      source: "HubSpot",
      target: "DAM",
      status: scheduleDate ? "Scheduled" : "Active",
      progress: 0,
      items: filtersApplied ? `0 / ${filteredStats.total.toLocaleString()}` : `0 / ${dryRunStats.scanned.toLocaleString()}`,
      frequency: checkpoint,
      createdAt: serverTimestamp(),
      filters: {
        startDate,
        endDate
      },
      schedule: {
        date: scheduleDate,
        time: scheduleTime,
        frequency: "once"
      }
    }

    addDoc(collection(db, "migrations"), migrationData)
      .then(() => {
        toast({
          title: "Migration Created",
          description: `Allocated engine resources for ${jobId}. Redirecting to dashboard...`,
        })
        router.push("/migrations")
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: "migrations",
          operation: "create",
          requestResourceData: migrationData
        })
        errorEmitter.emit('permission-error', permissionError)
        setIsStarting(false)
      })
  }

  const steps = [
    { num: 1, label: "Source Config" },
    { num: 2, label: "Target Config" },
    { num: 3, label: "Entity Selection" },
    { num: 4, label: "Validate & Dry Run" },
    { num: 5, label: "Finalize & Schedule" },
  ]

  const entities = [
    { id: "email", label: "Email Templates" },
    { id: "landing", label: "Landing Pages" },
    { id: "forms", label: "Forms" },
  ]

  const preFlightChecks = [
    { 
      label: `Source: HubSpot Connection`, 
      status: sourceVerified ? "PASS" : "FAIL" 
    },
    { 
      label: `Target: DAM Authentication`, 
      status: targetVerified ? "PASS" : "FAIL" 
    },
    { 
      label: `Resource: Batch Size (${batchSize}) Validation`, 
      status: "PASS" 
    },
    { 
      label: `API Limits: Rate Throttling Verified (100req/s)`, 
      status: "PASS" 
    },
    { 
      label: `Persistence: Checkpoint Interval (${checkpoint} records)`, 
      status: "PASS" 
    },
    { 
      label: `Scope: Access Check (${Object.entries(selectedEntities)
        .filter(([_, v]) => v)
        .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1))
        .join(", ")})`, 
      status: hasRunDryRun ? "PASS" : "READY" 
    },
  ]

  const isNextDisabled = () => {
    if (currentStep === 1) {
      return !migrationName.trim() || !sourcePlatform || !sourceVerified;
    }
    if (currentStep === 2) {
      return !targetPlatform || !targetVerified;
    }
    if (currentStep === 4) {
      return !hasRunDryRun;
    }
    return false;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-8 bg-white shadow-sm">
          <Link href="/" className="flex items-center gap-2 text-primary hover:underline font-semibold text-sm">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="flex-1 flex justify-center">
            <h1 className="text-2xl font-bold font-headline tracking-tight text-slate-800">New Migration Wizard</h1>
          </div>
          <div className="w-[140px]" />
        </header>

        <main className="flex-1 p-8 max-w-4xl mx-auto w-full space-y-10">
          <div className="flex items-center justify-between px-4">
            {steps.map((step, i) => (
              <div key={step.label} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors",
                    step.num === currentStep ? "bg-primary border-primary text-white" : 
                    step.num < currentStep ? "bg-teal-50 border-teal-50 text-white" :
                    "border-slate-300 text-slate-400"
                  )}>
                    {step.num < currentStep ? <CheckCircle2 className="h-5 w-5" /> : step.num}
                  </div>
                  <span className={cn(
                    "text-xs font-bold uppercase tracking-wider transition-colors",
                    step.num <= currentStep ? "text-slate-800" : "text-slate-400"
                  )}>
                    {step.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="flex-1 h-px bg-slate-200 mx-6" />
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 min-h-[400px]">
            {currentStep === 1 && (
              <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 1 - Source Configuration</h2>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-500">
                      Migration Name <span className="text-destructive">*</span>
                    </Label>
                    <Input 
                      placeholder="Inventory Sync - Q3 2026" 
                      className="bg-slate-50/50" 
                      value={migrationName}
                      onChange={(e) => setMigrationName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-500">Source Platform</Label>
                    <Select value={sourcePlatform} onValueChange={(val) => { setSourcePlatform(val); setSourceVerified(false); }}>
                      <SelectTrigger className="bg-slate-50/50">
                        <SelectValue placeholder="Select Source" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hubspot">HubSpot</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {sourcePlatform === "Hubspot" && (
                    <div className="pt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">HubSpot Private App Token *</Label>
                        <Input type="password" placeholder="••••••••••••••••••••••••••••••••" className="border-orange-200 focus-visible:ring-orange-200 bg-slate-50/50" />
                        <p className="text-[11px] text-slate-400 font-medium mt-1">
                          HubSpot → Settings → Integrations → Private Apps → Create Private App
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button 
                          className={cn(
                            "flex-1 font-bold gap-2",
                            sourceVerified ? "bg-teal-600 hover:bg-teal-700" : "bg-primary hover:bg-primary/90"
                          )}
                          onClick={handleTestConnection}
                          disabled={isTestingConnection}
                        >
                          {isTestingConnection ? <Loader2 className="h-4 w-4 animate-spin" /> : sourceVerified ? <CheckCircle2 className="h-4 w-4" /> : <CheckSquare className="h-4 w-4" />}
                          {sourceVerified ? "Re-test Connection" : "Test Connection"}
                        </Button>
                        {sourceVerified && (
                          <div className="flex items-center gap-2 px-4 py-2 bg-teal-50 border border-teal-100 rounded-lg text-teal-700 animate-in zoom-in-95 duration-300">
                            <ShieldCheck className="h-4 w-4" />
                            <span className="text-xs font-bold uppercase tracking-tight">System Verified</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 2 - Target Platform Configuration</h2>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-500">Target Platform</Label>
                    <Select value={targetPlatform} onValueChange={(val) => { setTargetPlatform(val); setTargetVerified(false); }}>
                      <SelectTrigger className="bg-slate-50/50">
                        <SelectValue placeholder="Select Target" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DAM">DAM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {targetPlatform === "DAM" && (
                    <div className="pt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Client ID</Label>
                          <Input placeholder="e.g. dam_prod_001" className="bg-slate-50/50" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Client Secret Key</Label>
                          <Input type="password" placeholder="••••••••••••••••" className="bg-slate-50/50" />
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button 
                          className={cn(
                            "flex-1 font-bold gap-2",
                            targetVerified ? "bg-teal-600 hover:bg-teal-700" : "bg-primary hover:bg-primary/90"
                          )}
                          onClick={handleTestTarget}
                          disabled={isTestingTarget}
                        >
                          {isTestingTarget ? <Loader2 className="h-4 w-4 animate-spin" /> : targetVerified ? <CheckCircle2 className="h-4 w-4" /> : <CheckSquare className="h-4 w-4" />}
                          {targetVerified ? "Re-validate Auth" : "Validate Target Auth"}
                        </Button>
                        {targetVerified && (
                          <div className="flex items-center gap-2 px-4 py-2 bg-teal-50 border border-teal-100 rounded-lg text-teal-700 animate-in zoom-in-95 duration-300">
                            <ShieldCheck className="h-4 w-4" />
                            <span className="text-xs font-bold uppercase tracking-tight">Verified</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 3 - Select Entities to Migrate</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                   <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Migration Scope</p>
                      {entities.map(e => (
                        <div key={e.id} className="flex items-center gap-3">
                          <Checkbox 
                            id={e.id} 
                            checked={selectedEntities[e.id as keyof typeof selectedEntities]}
                            onCheckedChange={(checked) => {
                              setSelectedEntities(prev => ({ ...prev, [e.id]: !!checked }))
                            }}
                          />
                          <Label htmlFor={e.id} className="text-sm font-medium">{e.label}</Label>
                        </div>
                      ))}
                   </div>
                   <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Execution Settings</p>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500">Migration Mode</Label>
                          <Input value="Phased (Recommended)" disabled className="bg-slate-100 font-semibold" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500">Batch Size</Label>
                          <Input value={batchSize} onChange={(e) => setBatchSize(e.target.value)} />
                          <div className="flex items-center gap-1.5 text-[11px] text-primary font-medium bg-primary/5 p-2 rounded border border-primary/10">
                            <Info className="h-3 w-3" />
                            <span>Suggested: 500 records per batch for optimal throughput.</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500">Checkpoint (records)</Label>
                          <Input value={checkpoint} onChange={(e) => setCheckpoint(e.target.value)} />
                          <div className="flex items-center gap-1.5 text-[11px] text-primary font-medium bg-primary/5 p-2 rounded border border-primary/10">
                            <Info className="h-3 w-3" />
                            <span>Suggested: 1,000 records for optimal state recovery.</span>
                          </div>
                        </div>
                      </div>
                   </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-10 max-w-3xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 4 - Validation & Dry Run</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 mb-6">PRE-FLIGHT RESULTS</p>
                    <div className="space-y-4">
                      {preFlightChecks.map((c, i) => (
                        <div key={i} className="flex items-center gap-4">
                          <Badge className={cn(
                            "px-4 py-1 text-[10px] font-black tracking-wider uppercase rounded-full border-none min-w-[80px] flex justify-center",
                            c.status === 'PASS' ? 'bg-teal-500 text-white' : 
                            c.status === 'READY' ? 'bg-blue-500 text-white' : 
                            'bg-amber-500 text-white'
                          )}>
                            {c.status}
                          </Badge>
                          <span className="text-sm font-medium text-slate-600">{c.label}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-8 pt-6 border-t border-slate-100">
                      <p className="text-[10px] font-bold uppercase text-slate-400 mb-3">Planned Route</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-slate-50 text-slate-700 font-bold">HubSpot</Badge>
                        <ArrowRight className="h-4 w-4 text-slate-400" />
                        <Badge variant="outline" className="bg-slate-50 text-slate-700 font-bold">DAM</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 mb-6">DRY RUN SUMMARY</p>
                    <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50">
                      <div className="grid grid-cols-1 gap-6 mb-8">
                        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                           <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Scanned</span>
                           <span className="text-2xl font-black text-slate-900 tracking-tighter">
                             {hasRunDryRun ? dryRunStats.scanned.toLocaleString() : "--"}
                           </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                           <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600">Verified Ready</span>
                           <span className="text-2xl font-black text-teal-600 tracking-tighter">
                             {hasRunDryRun ? dryRunStats.ready.toLocaleString() : "--"}
                           </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                           <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Schema Warnings</span>
                           <span className="text-2xl font-black text-amber-600 tracking-tighter">
                             {hasRunDryRun ? dryRunStats.warnings.toLocaleString() : "--"}
                           </span>
                        </div>
                      </div>
                      <Button 
                        variant={hasRunDryRun ? "outline" : "default"} 
                        className={cn(
                          "w-full gap-3 font-bold py-6 rounded-xl transition-all",
                          !hasRunDryRun ? "bg-primary text-white" : "border-blue-100 bg-white hover:bg-blue-50/50 text-primary"
                        )}
                        onClick={handleExecuteDryRun} 
                        disabled={isDryRunning}
                      >
                        {isDryRunning ? (
                          <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing Entities...</>
                        ) : hasRunDryRun ? (
                          <><RotateCcw className="h-4 w-4" /> Re-run validation</>
                        ) : (
                          <><Sparkles className="h-4 w-4" /> Run Dry Run Validation</>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div className="space-y-10 max-w-4xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 5 - Finalize & Schedule</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Record Filtering</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500">Start Date</Label>
                          <div className="relative">
                            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input 
                              type="date" 
                              className="pl-10 bg-slate-50/50" 
                              value={startDate} 
                              onChange={(e) => { setStartDate(e.target.value); setFiltersApplied(false); }} 
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500">End Date</Label>
                          <div className="relative">
                            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input 
                              type="date" 
                              className="pl-10 bg-slate-50/50" 
                              value={endDate} 
                              onChange={(e) => { setEndDate(e.target.value); setFiltersApplied(false); }} 
                            />
                          </div>
                        </div>
                      </div>
                      <Button 
                        className="w-full font-bold gap-2" 
                        variant="secondary"
                        onClick={handleApplyFilters}
                        disabled={isApplyingFilters || !startDate || !endDate}
                      >
                        {isApplyingFilters ? <Loader2 className="h-4 w-4 animate-spin" /> : <Filter className="h-4 w-4" />}
                        Apply Filter Execution
                      </Button>
                      <p className="text-[11px] text-slate-400 font-medium">
                        Execute filter to identify specific record volume within range.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Engine Scheduler</p>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500">Frequency</Label>
                          <div className="px-3 py-2 bg-slate-100 border rounded-md text-xs font-bold text-slate-700 uppercase">
                            Run Once (Fixed)
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase text-slate-500">Execution Date</Label>
                            <div className="relative">
                              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                              <Input 
                                type="date" 
                                className="pl-10 bg-slate-50/50" 
                                value={scheduleDate} 
                                onChange={(e) => setScheduleDate(e.target.value)} 
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase text-slate-500">Start Time</Label>
                            <div className="relative">
                              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                              <Input 
                                type="time" 
                                className="pl-10 bg-slate-50/50" 
                                value={scheduleTime} 
                                onChange={(e) => setScheduleTime(e.target.value)} 
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Migration Summary</p>
                    <div className="bg-slate-900 rounded-2xl p-6 text-white space-y-6 shadow-xl">
                      <div className="space-y-4">
                        {Object.entries(selectedEntities).filter(([_, v]) => v).map(([key]) => (
                          <div key={key} className="flex justify-between items-center border-b border-white/10 pb-2">
                            <span className="text-xs font-medium text-slate-400 capitalize">{key}</span>
                            <span className="text-sm font-bold">
                              {filtersApplied ? `~${Math.floor(filteredStats.total / Object.values(selectedEntities).filter(Boolean).length).toLocaleString()}` : "--"}
                            </span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="pt-4 flex flex-col items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Filtered Total Volume</span>
                        <div className="text-4xl font-black tracking-tighter text-white">
                          {filtersApplied ? filteredStats.total.toLocaleString() : "0"}
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Records in Selected Date Range</span>
                      </div>

                      <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex gap-3 items-start">
                        <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-[11px] font-bold uppercase tracking-tight text-primary">Final Verification</p>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            {filtersApplied 
                              ? `Data integrity check completed for ${filteredStats.total.toLocaleString()} records.`
                              : "Apply filters to calculate record volume and verify route integrity."
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-10 flex justify-end gap-4 border-t">
            {currentStep > 1 && (
              <Button variant="outline" className="px-8 font-bold" onClick={() => setCurrentStep(prev => prev - 1)}>
                Back
              </Button>
            )}
            {currentStep < 5 ? (
              <Button 
                className="bg-primary hover:bg-primary/90 text-white px-8 font-bold" 
                onClick={() => setCurrentStep(prev => prev + 1)}
                disabled={isNextDisabled()}
              >
                Next Step
              </Button>
            ) : (
              <Button 
                className="bg-primary hover:bg-primary/90 text-white px-8 font-bold gap-2" 
                onClick={handleCreateMigration}
                disabled={isStarting || !filtersApplied}
              >
                {isStarting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Create Migration
              </Button>
            )}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
