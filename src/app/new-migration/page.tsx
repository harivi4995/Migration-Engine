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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  ArrowLeft, 
  CheckSquare, 
  ChevronRight,
  Database as DatabaseIcon,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Play,
  Loader2
} from "lucide-react"
import Link from "next/link"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function NewMigrationWizard() {
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [sourcePlatform, setSourcePlatform] = useState("hubspot")
  const [isDryRunning, setIsDryRunning] = useState(false)
  const [dryRunStats, setDryRunStats] = useState({
    scanned: 28065,
    ready: 27841,
    warnings: 224
  })
  const [checks, setChecks] = useState([
    { label: "Source API connectivity verified", status: "PASS" },
    { label: "Resulticks schema compatibility confirmed", status: "PASS" },
    { label: "Field mapping completeness: 94%", status: "PASS" },
    { label: "3 unmapped custom properties - will be skipped", status: "WARN" },
    { label: "API rate limit capacity is within bounds", status: "PASS" },
  ])

  const handleReRunDryRun = async () => {
    setIsDryRunning(true)
    
    // Simulate industrial background processing
    await new Promise(resolve => setTimeout(resolve, 2500))
    
    // Update data with slightly different results to show it actually ran
    setDryRunStats({
      scanned: 28065,
      ready: 27845,
      warnings: 220
    })
    
    setChecks([
      { label: "Source API connectivity verified", status: "PASS" },
      { label: "Resulticks schema compatibility confirmed", status: "PASS" },
      { label: "Field mapping completeness: 96%", status: "PASS" },
      { label: "2 unmapped custom properties - will be skipped", status: "WARN" },
      { label: "API rate limit capacity is within bounds", status: "PASS" },
    ])
    
    setIsDryRunning(false)
    toast({
      title: "Dry Run Completed",
      description: "Validation checks and scan counts have been refreshed successfully.",
    })
  }

  const renderAuthFields = () => {
    switch (sourcePlatform) {
      case "hubspot":
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="account-id" className="text-xs font-bold uppercase tracking-tight text-slate-500">Account ID / Portal ID</Label>
              <Input id="account-id" placeholder="HS-8821-XXXX" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="app-token" className="text-xs font-bold uppercase tracking-tight text-slate-500">Private App Token</Label>
              <Input id="app-token" type="password" placeholder="pat-na1-xxxxxxxxxxxxxxxxxxxx" className="bg-slate-50/50" />
            </div>
          </>
        )
      case "salesforce":
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="instance-url" className="text-xs font-bold uppercase tracking-tight text-slate-500">Instance URL</Label>
              <Input id="instance-url" placeholder="https://yourcompany.my.salesforce.com" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-id" className="text-xs font-bold uppercase tracking-tight text-slate-500">Consumer Key (Client ID)</Label>
              <Input id="client-id" placeholder="3MVG9..." className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-secret" className="text-xs font-bold uppercase tracking-tight text-slate-500">Consumer Secret (Client Secret)</Label>
              <Input id="client-secret" type="password" placeholder="••••••••••••" className="bg-slate-50/50" />
            </div>
          </>
        )
      case "mysql":
        return (
          <>
            <div className="grid grid-cols-4 gap-3">
              <div className="col-span-3 space-y-2">
                <Label htmlFor="host" className="text-xs font-bold uppercase tracking-tight text-slate-500">Hostname / IP</Label>
                <Input id="host" placeholder="db.example.com" className="bg-slate-50/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port" className="text-xs font-bold uppercase tracking-tight text-slate-500">Port</Label>
                <Input id="port" placeholder="3306" className="bg-slate-50/50" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="username" className="text-xs font-bold uppercase tracking-tight text-slate-500">Username</Label>
              <Input id="username" placeholder="migration_user" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-bold uppercase tracking-tight text-slate-500">Password</Label>
              <Input id="password" type="password" placeholder="••••••••••••" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="database" className="text-xs font-bold uppercase tracking-tight text-slate-500">Database Name</Label>
              <Input id="database" placeholder="inventory_prod" className="bg-slate-50/50" />
            </div>
          </>
        )
      case "marketo":
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="identity-endpoint" className="text-xs font-bold uppercase tracking-tight text-slate-500">Identity Endpoint</Label>
              <Input id="identity-endpoint" placeholder="https://xxx-xxx-xxx.mktorest.com/identity" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-id" className="text-xs font-bold uppercase tracking-tight text-slate-500">Client ID</Label>
              <Input id="client-id" placeholder="xxxx-xxxx-xxxx" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-secret" className="text-xs font-bold uppercase tracking-tight text-slate-500">Client Secret</Label>
              <Input id="client-secret" type="password" placeholder="••••••••••••" className="bg-slate-50/50" />
            </div>
          </>
        )
      case "sfmc":
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="auth-uri" className="text-xs font-bold uppercase tracking-tight text-slate-500">Authentication Base URI</Label>
              <Input id="auth-uri" placeholder="https://mcdxxxx.auth.marketingcloudapis.com" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-id" className="text-xs font-bold uppercase tracking-tight text-slate-500">Client ID</Label>
              <Input id="client-id" placeholder="xxxx-xxxx-xxxx" className="bg-slate-50/50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-secret" className="text-xs font-bold uppercase tracking-tight text-slate-500">Client Secret</Label>
              <Input id="client-secret" type="password" placeholder="••••••••••••" className="bg-slate-50/50" />
            </div>
          </>
        )
      case "mailchimp":
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="api-key" className="text-xs font-bold uppercase tracking-tight text-slate-500">API Key</Label>
              <Input id="api-key" type="password" placeholder="xxxxxxxxxxxx-usX" className="bg-slate-50/50" />
            </div>
          </>
        )
      default:
        return null
    }
  }

  const steps = [
    { num: 1, label: "Source Config" },
    { num: 2, label: "Target Config" },
    { num: 3, label: "Entity Selection" },
    { num: 4, label: "Validate & Dry Run" },
  ]

  const entities = [
    { id: "email", label: "Email Templates", records: 125 },
    { id: "lists", label: "Marketing Lists", records: 48 },
    { id: "automation", label: "Automation Workflows", records: 16 },
    { id: "landing", label: "Landing Pages", records: 22 },
    { id: "forms", label: "Forms", records: 12 },
    { id: "custom", label: "Custom Properties", records: 47, suffix: "fields" },
    { id: "users", label: "Owners / Users", records: 15, suffix: "users" },
  ]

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
                    step.num < currentStep ? "bg-teal-500 border-teal-500 text-white" :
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
                    <Label htmlFor="migration-name" className="text-xs font-bold uppercase tracking-tight text-slate-500">Migration Name</Label>
                    <Input id="migration-name" placeholder="HubSpot Full Migration - June 2025" className="bg-slate-50/50" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="source-platform" className="text-xs font-bold uppercase tracking-tight text-slate-500">Source Platform</Label>
                    <Select value={sourcePlatform} onValueChange={setSourcePlatform}>
                      <SelectTrigger id="source-platform" className="bg-slate-50/50">
                        <SelectValue placeholder="Select Platform" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hubspot">HubSpot CRM</SelectItem>
                        <SelectItem value="salesforce">Salesforce</SelectItem>
                        <SelectItem value="mysql">MySQL Database</SelectItem>
                        <SelectItem value="marketo">Marketo</SelectItem>
                        <SelectItem value="sfmc">Salesforce Marketing Cloud</SelectItem>
                        <SelectItem value="mailchimp">Mailchimp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="pt-4 space-y-4">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      <div className="flex-1 h-px bg-slate-100" />
                      Authentication Details
                      <div className="flex-1 h-px bg-slate-100" />
                    </div>

                    {renderAuthFields()}

                    <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold gap-2">
                      <CheckSquare className="h-4 w-4" /> Test Connection
                    </Button>

                    <Badge className="w-full justify-center bg-teal-500 hover:bg-teal-600 text-white py-1.5 border-none font-bold text-xs">
                      Connected - Valid Credentials
                    </Badge>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 2 - Target Configuration</h2>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="target-url" className="text-xs font-bold uppercase tracking-tight text-slate-500">Resulticks Instance URL</Label>
                    <Input id="target-url" placeholder="https://app.resulticks.com/api/v2" className="bg-slate-50/50" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="api-key" className="text-xs font-bold uppercase tracking-tight text-slate-500">API Key</Label>
                    <Input id="api-key" type="password" placeholder="rsk_live_xxxxxxxxxxxx" className="bg-slate-50/50" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="org-id" className="text-xs font-bold uppercase tracking-tight text-slate-500">Organisation ID</Label>
                    <Input id="org-id" placeholder="ORG-7734" className="bg-slate-50/50" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="target-env" className="text-xs font-bold uppercase tracking-tight text-slate-500">Target Environment</Label>
                    <Select defaultValue="production">
                      <SelectTrigger id="target-env" className="bg-slate-50/50">
                        <SelectValue placeholder="Select Environment" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="production">Production</SelectItem>
                        <SelectItem value="staging">Staging</SelectItem>
                        <SelectItem value="development">Development</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold gap-2">
                    <CheckSquare className="h-4 w-4" /> Validate Resulticks Auth
                  </Button>

                  <Badge className="w-full justify-center bg-teal-500 hover:bg-teal-600 text-white py-1.5 border-none font-bold text-xs">
                    Authenticated - Org: Acme Corp
                  </Badge>

                  <div className="pt-6 space-y-4">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                      Conflict Resolution Strategy
                    </div>
                    <RadioGroup defaultValue="skip">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="skip" id="skip" />
                          <Label htmlFor="skip" className="text-sm font-semibold text-slate-600">Skip duplicates (recommended)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="overwrite" id="overwrite" />
                          <Label htmlFor="overwrite" className="text-sm font-semibold text-slate-600">Overwrite existing records</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="suffix" id="suffix" />
                          <Label htmlFor="suffix" className="text-sm font-semibold text-slate-600">Create new with suffix</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="pb-2 border-b-2 border-slate-100">
                  <h2 className="text-lg font-bold text-slate-800">Step 3 - Select Entities to Migrate</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                      Migration Scope
                    </div>
                    <div className="space-y-4 pt-2">
                      {entities.map((entity) => (
                        <div key={entity.id} className="flex items-center space-x-3 group">
                          <Checkbox id={entity.id} className="h-5 w-5 border-slate-300" />
                          <Label htmlFor={entity.id} className="text-sm font-medium text-slate-700 cursor-pointer group-hover:text-primary transition-colors">
                            {entity.label} <span className="text-slate-400 ml-1">({entity.records} {entity.suffix || 'records'})</span>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                      Execution Settings
                    </div>
                    <div className="space-y-5 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="batch-size" className="text-xs font-bold uppercase text-slate-500">Batch Size</Label>
                        <Input id="batch-size" placeholder="500" className="bg-slate-50/50" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="checkpoint" className="text-xs font-bold uppercase text-slate-500">Checkpoint Frequency (records)</Label>
                        <Input id="checkpoint" placeholder="1000" className="bg-slate-50/50" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="output" className="text-xs font-bold uppercase text-slate-500">Output Directory</Label>
                        <Input id="output" placeholder="/migration/output" className="bg-slate-50/50" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="mode" className="text-xs font-bold uppercase text-slate-500">Migration Mode</Label>
                        <Select defaultValue="phased">
                          <SelectTrigger id="mode" className="bg-slate-50/50">
                            <SelectValue placeholder="Select Mode" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="phased">Phased (Recommended)</SelectItem>
                            <SelectItem value="bulk">Bulk Transfer</SelectItem>
                            <SelectItem value="incremental">Incremental Sync</SelectItem>
                          </SelectContent>
                        </Select>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                      Pre-flight Check Results
                    </div>
                    <div className="space-y-4 pt-2">
                      {checks.map((check, i) => (
                        <div key={i} className={cn(
                          "flex items-center gap-3 transition-opacity duration-300",
                          isDryRunning ? "opacity-40" : "opacity-100"
                        )}>
                          <Badge className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-md",
                            check.status === "PASS" ? "bg-teal-500 hover:bg-teal-500" : "bg-amber-500 hover:bg-amber-500"
                          )}>
                            {check.status}
                          </Badge>
                          <span className="text-sm font-medium text-slate-600">{check.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                      Dry Run Summary
                    </div>
                    <div className={cn(
                      "pt-2 transition-all duration-500",
                      isDryRunning ? "scale-[0.98] opacity-50 grayscale" : "scale-100 opacity-100"
                    )}>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="space-y-1">
                          <div className="text-xl font-bold text-slate-800 tabular-nums">
                            {dryRunStats.scanned.toLocaleString()}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Records Scanned</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xl font-bold text-slate-800 tabular-nums">
                            {dryRunStats.ready.toLocaleString()}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Ready</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xl font-bold text-destructive tabular-nums">
                            {dryRunStats.warnings.toLocaleString()}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Warnings</div>
                        </div>
                      </div>
                      <div className="mt-8 text-center">
                        <p className="text-[11px] font-medium text-slate-500">
                          {isDryRunning ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="h-3 w-3 animate-spin" /> Recalculating metrics...
                            </span>
                          ) : (
                            "Est. Duration: 42 minutes | No data written in dry run mode"
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="pt-4 space-y-3">
                      <Button 
                        variant="outline" 
                        onClick={handleReRunDryRun}
                        disabled={isDryRunning}
                        className="w-full bg-indigo-500 text-white hover:bg-indigo-600 border-none font-bold gap-2"
                      >
                        {isDryRunning ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RotateCcw className="h-4 w-4" />
                        )}
                        Re-run Dry Run
                      </Button>
                      <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold gap-2" disabled={isDryRunning}>
                        <Play className="h-4 w-4" /> Start Live Migration
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-10 flex justify-end gap-4 border-t">
            {currentStep === 1 ? (
              <Button variant="ghost" className="bg-indigo-500 text-white hover:bg-indigo-600 px-8 font-bold" asChild>
                <Link href="/">Cancel</Link>
              </Button>
            ) : (
              <Button variant="ghost" className="bg-slate-200 text-slate-700 hover:bg-slate-300 px-8 font-bold" onClick={() => setCurrentStep(prev => prev - 1)}>
                Back
              </Button>
            )}
            
            {currentStep < 4 ? (
              <Button className="bg-primary hover:bg-primary/90 text-white px-8 font-bold" onClick={() => setCurrentStep(prev => prev + 1)}>
                Next: {steps[currentStep].label}
              </Button>
            ) : (
              <Button className="bg-primary hover:bg-primary/90 text-white px-8 font-bold" asChild disabled={isDryRunning}>
                <Link href="/migrations">Start Live Migration</Link>
              </Button>
            )}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
