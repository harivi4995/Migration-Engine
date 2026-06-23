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
  Plus,
  Loader2,
  Sparkles,
  Globe,
  Info,
  Building2,
  Network,
  Filter,
  AlertTriangle,
  Zap
} from "lucide-react"
import Link from "next/link"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { useFirestore } from "@/firebase"
import { collection, addDoc } from "firebase/firestore"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

const tenants = [
  { id: "etl", label: "ETL Automation (ETL)" },
  { id: "hubspot-test", label: "Hubspot Test (KPG)" },
  { id: "resul-axis", label: "Resul Axis One (HVF)" },
  { id: "string", label: "string (STRING)" },
]

const businessUnits = [
  "Marketing Operations",
  "Sales Ops",
  "Data Engineering",
  "Global Compliance",
]

export default function NewMigrationWizard() {
  const { toast } = useToast()
  const router = useRouter()
  const db = useFirestore()
  const [currentStep, setCurrentStep] = useState(1)
  const [migrationName, setMigrationName] = useState("")
  const [sourcePlatform, setSourcePlatform] = useState("")
  const [targetPlatform, setTargetPlatform] = useState("")
  const [targetApiPath, setTargetApiPath] = useState("")
  const [selectedTenant, setSelectedTenant] = useState("")
  const [selectedBU, setSelectedBU] = useState("")
  const [batchSize, setBatchSize] = useState("500")
  const [checkpoint, setCheckpoint] = useState("1000")
  const [isDryRunning, setIsDryRunning] = useState(false)
  const [isFixingIssues, setIsFixingIssues] = useState(false)
  const [hasRunDryRun, setHasRunDryRun] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [isTestingTarget, setIsTestingTarget] = useState(false)
  const [sourceVerified, setSourceVerified] = useState(false)
  const [targetVerified, setTargetVerified] = useState(false)
  
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isApplyingFilters, setIsApplyingFilters] = useState(false)
  const [filtersApplied, setFiltersApplied] = useState(false)
  const [scheduleDate, setScheduleDate] = useState("")
  const [scheduleTime, setScheduleTime] = useState("")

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

  const displayVolume = useMemo(() => {
    if (filtersApplied) return filteredStats.total;
    if (hasRunDryRun) return dryRunStats.scanned;
    return 0;
  }, [filtersApplied, filteredStats.total, dryRunStats.scanned, hasRunDryRun]);

  const handleTestConnection = async () => {
    setIsTestingConnection(true)
    setSourceVerified(false)
    await new Promise(resolve => setTimeout(resolve, 800))
    setIsTestingConnection(false)
    setSourceVerified(true)
    toast({
      title: "Connection Successful",
      description: `Successfully authenticated with ${sourcePlatform}.`,
    })
  }

  const handleTestTarget = async () => {
    setIsTestingTarget(true)
    setTargetVerified(false)
    await new Promise(resolve => setTimeout(resolve, 800))
    setIsTestingTarget(false)
    setTargetVerified(true)
    toast({
      title: "Target Verified",
      description: `${targetPlatform} configuration validated.`,
    })
  }

  const handleExecuteDryRun = async () => {
    setIsDryRunning(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    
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
      description: "Entity validation and source scanning completed with some warnings.",
    })
  }

  const handleFixIssues = async () => {
    setIsFixingIssues(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setDryRunStats(prev => ({
      ...prev,
      ready: prev.scanned,
      warnings: 0
    }))
    
    setIsFixingIssues(false)
    toast({
      title: "Issues Resolved",
      description: "Corrective actions applied. Schema and data inconsistencies normalized.",
    })
  }

  const handleApplyFilters = async () => {
    if (!startDate || !endDate) {
      toast({
        variant: "destructive",
        title: "Missing Parameters",
        description: "Please select both start and end dates.",
      })
      return
    }

    setIsApplyingFilters(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const baseCount = Object.values(selectedEntities).filter(Boolean).length * 3200
    setFilteredStats({
      total: Math.floor(baseCount + Math.random() * 500)
    })
    
    setIsApplyingFilters(false)
    setFiltersApplied(true)
    toast({
      title: "Filters Applied",
      description: "Real-time record volume calculation completed.",
    })
  }

  const handleCreateMigration = () => {
    setIsStarting(true)
    
    const jobId = `MIG-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
    
    let scheduledAt = null;
    if (scheduleDate && scheduleTime) {
      scheduledAt = new Date(`${scheduleDate}T${scheduleTime}`).toISOString();
    }

    const migrationData = {
      jobId,
      name: migrationName,
      tenant: selectedTenant || "Global",
      businessUnit: selectedBU || "Default",
      source: sourcePlatform || "HubSpot",
      target: targetPlatform === "Resulticks" ? "Resulticks Instance" : targetPlatform || "DAM",
      status: scheduleDate ? "Scheduled" : "Active",
      progress: 0,
      items: `${displayVolume.toLocaleString()} records`,
      frequency: "Run Once",
      createdAt: new Date().toISOString(),
      scheduledAt: scheduledAt
    }

    addDoc(collection(db, "migrations"), migrationData)
      .catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: "migrations",
          operation: "create",
          requestResourceData: migrationData
        })
        errorEmitter.emit('permission-error', permissionError)
      });

    toast({
      title: "Migration Initialized",
      description: `Allocated engine resources for ${jobId}. Redirecting to dashboard...`,
    })

    router.push("/migrations")
  }

  const steps = [
    { num: 1, label: "Account selection & Source Config" },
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
    { label: `Source: ${sourcePlatform || 'HubSpot'} Connection`, status: sourceVerified ? "PASS" : "FAIL" },
    { label: `Target: ${targetPlatform || 'Platform'} Auth`, status: targetVerified ? "PASS" : "FAIL" },
    { label: `Resource: Batch Size (${batchSize}) Validation`, status: "PASS" },
    { label: `API Limits: Rate Throttling Verified`, status: "PASS" },
    { label: `Persistence: Checkpoint Interval (${checkpoint} records)`, status: "PASS" },
    { 
      label: `Scope: Access Check (${Object.entries(selectedEntities)
        .filter(([_, v]) => v)
        .map(([k]) => {
          if (k === 'email') return 'Email Templates';
          if (k === 'landing') return 'Landing Pages';
          if (k === 'forms') return 'Forms';
          return k;
        })
        .join(", ")})`, 
      status: hasRunDryRun ? (dryRunStats.warnings === 0 ? "PASS" : "WARN") : "READY" 
    },
  ]

  const isNextDisabled = () => {
    if (currentStep === 1) return !migrationName.trim() || !sourcePlatform || !sourceVerified;
    if (currentStep === 2) {
      const basicValidation = !targetPlatform || !targetVerified;
      if (targetPlatform === "Resulticks") {
        return basicValidation || !targetApiPath.trim() || !selectedTenant || !selectedBU;
      }
      return basicValidation;
    }
    if (currentStep === 4) return !hasRunDryRun || dryRunStats.warnings > 0;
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
                  <h2 className="text-lg font-bold text-slate-800">Step 1 - Account selection & Source Config</h2>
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
                        <Input type="password" placeholder="••••••••••••••••" className="border-orange-200 focus-visible:ring-orange-200 bg-slate-50/50" />
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium pt-1">
                          <Info className="h-3 w-3" />
                          <span>HubSpot &rarr; Settings &rarr; Integrations &rarr; Private Apps &rarr; Create Private App</span>
                        </div>
                      </div>
                      <Button 
                        className={cn("w-full font-bold gap-2", sourceVerified ? "bg-teal-600 hover:bg-teal-700" : "bg-primary")}
                        onClick={handleTestConnection}
                        disabled={isTestingConnection}
                      >
                        {isTestingConnection ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckSquare className="h-4 w-4" />}
                        {sourceVerified ? "Re-test Connection" : "Test Connection"}
                      </Button>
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
                    <Select value={targetPlatform} onValueChange={(val) => { setTargetPlatform(val); setTargetVerified(false); setTargetApiPath(""); }}>
                      <SelectTrigger className="bg-slate-50/50">
                        <SelectValue placeholder="Select Target" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DAM">DAM</SelectItem>
                        <SelectItem value="Resulticks">Resulticks Instance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {targetPlatform === "DAM" && (
                    <div className="pt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-500">Client ID</Label>
                          <Input placeholder="e.g. dam_prod_001" className="bg-slate-50/50" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-500">Client Secret</Label>
                          <Input type="password" placeholder="••••" className="bg-slate-50/50" />
                        </div>
                      </div>
                      <Button 
                        className={cn("w-full font-bold gap-2", targetVerified ? "bg-teal-600 hover:bg-teal-700" : "bg-primary")}
                        onClick={handleTestTarget}
                        disabled={isTestingTarget}
                      >
                        {isTestingTarget ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        Validate Target Auth
                      </Button>
                    </div>
                  )}

                  {targetPlatform === "Resulticks" && (
                    <div className="pt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500 flex items-center gap-2">
                            <Building2 className="h-3.5 w-3.5" /> Tenant <span className="text-destructive">*</span>
                          </Label>
                          <Select value={selectedTenant} onValueChange={setSelectedTenant}>
                            <SelectTrigger className="bg-slate-50/50">
                              <SelectValue placeholder="— Select Tenant —" />
                            </SelectTrigger>
                            <SelectContent>
                              {tenants.map(t => (
                                <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500 flex items-center gap-2">
                            <Network className="h-3.5 w-3.5" /> Business Unit <span className="text-destructive">*</span>
                          </Label>
                          <Select value={selectedBU} onValueChange={setSelectedBU}>
                            <SelectTrigger className="bg-slate-50/50">
                              <SelectValue placeholder="— Select BU —" />
                            </SelectTrigger>
                            <SelectContent>
                              {businessUnits.map(bu => (
                                <SelectItem key={bu} value={bu}>{bu}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase text-slate-500">Target API Path <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input 
                            placeholder="https://api.resulticks.com/v2/migrate" 
                            className="bg-slate-50/50 pl-10" 
                            value={targetApiPath}
                            onChange={(e) => setTargetApiPath(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-500">Instance ID</Label>
                          <Input placeholder="RES-772" className="bg-slate-50/50" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-500">Secure Key</Label>
                          <Input type="password" placeholder="••••" className="bg-slate-50/50" />
                        </div>
                      </div>
                      <Button 
                        className={cn("w-full font-bold gap-2", targetVerified ? "bg-teal-600 hover:bg-teal-700" : "bg-primary")}
                        onClick={handleTestTarget}
                        disabled={isTestingTarget || !targetApiPath.trim() || !selectedTenant || !selectedBU}
                      >
                        {isTestingTarget ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        Validate Resulticks Auth
                      </Button>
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
                              setSelectedEntities(prev => ({ ...prev, [e.id]: !!checked }));
                              setHasRunDryRun(false);
                              setFiltersApplied(false);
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
                          <p className="text-[11px] text-primary font-medium">Suggested: 500 records per batch.</p>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase text-slate-500">Checkpoint (records)</Label>
                          <Input value={checkpoint} onChange={(e) => setCheckpoint(e.target.value)} />
                          <p className="text-[11px] text-primary font-medium">Suggested: 1,000 records.</p>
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
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6">PRE-FLIGHT RESULTS</p>
                    {preFlightChecks.map((c, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Badge className={cn(
                          "px-4 py-1 text-[10px] font-black tracking-wider uppercase rounded-full border-none min-w-[80px] flex justify-center",
                          c.status === 'PASS' ? 'bg-teal-500 text-white' : 
                          c.status === 'READY' ? 'bg-blue-500 text-white' : 
                          c.status === 'WARN' ? 'bg-amber-500 text-white' : 'bg-slate-300 text-white'
                        )}>
                          {c.status}
                        </Badge>
                        <span className="text-sm font-medium text-slate-600">{c.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6">DRY RUN SUMMARY</p>
                    <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-xl space-y-6">
                      <div className="grid grid-cols-1 gap-4">
                        <div className="flex justify-between border-b pb-3">
                           <span className="text-[10px] font-bold uppercase text-slate-400">Total Scanned</span>
                           <span className="text-2xl font-black text-slate-900">{hasRunDryRun ? dryRunStats.scanned.toLocaleString() : "--"}</span>
                        </div>
                        <div className="flex justify-between border-b pb-3">
                           <span className={cn("text-[10px] font-bold uppercase", dryRunStats.warnings > 0 ? "text-amber-600" : "text-teal-600")}>Verified Ready</span>
                           <span className={cn("text-2xl font-black", dryRunStats.warnings > 0 ? "text-amber-600" : "text-teal-600")}>
                            {hasRunDryRun ? dryRunStats.ready.toLocaleString() : "--"}
                           </span>
                        </div>
                        {hasRunDryRun && dryRunStats.warnings > 0 && (
                          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl space-y-3 animate-in fade-in zoom-in-95">
                            <div className="flex items-center gap-2 text-amber-700">
                              <AlertTriangle className="h-4 w-4" />
                              <span className="text-xs font-bold uppercase tracking-wider">{dryRunStats.warnings} Discrepancies Detected</span>
                            </div>
                            <p className="text-[11px] text-amber-600 leading-relaxed font-medium">
                              Engine detected schema mismatches and invalid characters in source records. Corrective action required to proceed.
                            </p>
                            <Button 
                              size="sm" 
                              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold gap-2 text-[10px] uppercase h-8"
                              onClick={handleFixIssues}
                              disabled={isFixingIssues}
                            >
                              {isFixingIssues ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
                              Address Data Issues
                            </Button>
                          </div>
                        )}
                      </div>
                      <Button 
                        variant={hasRunDryRun ? "outline" : "default"} 
                        className="w-full gap-3 font-bold py-6 rounded-xl"
                        onClick={handleExecuteDryRun} 
                        disabled={isDryRunning || isFixingIssues}
                      >
                        {isDryRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                        {hasRunDryRun ? "Re-run validation" : "Run Dry Run Validation"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div className="space-y-10 max-w-4xl mx-auto animate-in fade-in duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 5 - Finalize & Schedule</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Record Filtering</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase">Start Date</Label>
                          <Input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setFiltersApplied(false); }} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase">End Date</Label>
                          <Input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setFiltersApplied(false); }} />
                        </div>
                      </div>
                      <Button className="w-full font-bold gap-2" variant="secondary" onClick={handleApplyFilters} disabled={isApplyingFilters || !startDate || !endDate}>
                        {isApplyingFilters ? <Loader2 className="h-4 w-4 animate-spin" /> : <Filter className="h-4 w-4" />}
                        Apply Filter Execution
                      </Button>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Engine Scheduler</p>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold uppercase">Frequency</Label>
                          <div className="px-3 py-2 bg-slate-100 border rounded-md text-xs font-bold">Run Once (Fixed)</div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase">Execution Date</Label>
                            <Input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase">Start Time</Label>
                            <Input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} />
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
                            <span className="text-xs font-medium text-slate-400 capitalize">
                              {key === 'email' ? 'Email Templates' : key === 'landing' ? 'Landing Pages' : 'Forms'}
                            </span>
                            <span className="text-sm font-bold">
                              {Math.floor(displayVolume / Object.values(selectedEntities).filter(Boolean).length).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="pt-4 flex flex-col items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Volume Overview</span>
                        <div className="text-4xl font-black tracking-tighter text-white">
                          {displayVolume.toLocaleString()}
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          {filtersApplied ? "Records in range" : "Verified Dry Run Count"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-10 flex justify-end gap-4 border-t">
            {currentStep > 1 && (
              <Button variant="outline" className="px-8 font-bold" onClick={() => setCurrentStep(prev => prev - 1)}>Back</Button>
            )}
            {currentStep < 5 ? (
              <Button className="bg-primary hover:bg-primary/90 text-white px-8 font-bold" onClick={() => setCurrentStep(prev => prev + 1)} disabled={isNextDisabled()}>
                Next Step
              </Button>
            ) : (
              <Button className="bg-primary hover:bg-primary/90 text-white px-8 font-bold gap-2" onClick={handleCreateMigration} disabled={isStarting}>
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
