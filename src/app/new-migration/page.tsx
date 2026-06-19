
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
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  CheckSquare, 
  Database, 
  ChevronRight,
  ShieldCheck,
  Link as LinkIcon
} from "lucide-react"
import Link from "next/link"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"

export default function NewMigrationWizard() {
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
          <div className="w-[140px]" /> {/* Spacer to center title */}
        </header>

        <main className="flex-1 p-8 max-w-6xl mx-auto w-full space-y-10">
          {/* Stepper Indicator */}
          <div className="flex items-center justify-between px-4">
            {[
              { num: 1, label: "Source Config", active: true },
              { num: 2, label: "Target Config", active: true },
              { num: 3, label: "Entity Selection", active: false },
              { num: 4, label: "Validate & Dry Run", active: false },
            ].map((step, i, arr) => (
              <div key={step.label} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                    step.active ? "bg-primary border-primary text-white" : "border-slate-300 text-slate-400"
                  }`}>
                    {step.num}
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-wider ${
                    step.active ? "text-slate-800" : "text-slate-400"
                  }`}>
                    {step.label}
                  </span>
                </div>
                {i < arr.length - 1 && (
                  <div className="flex-1 h-px bg-slate-200 mx-6" />
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-4">
            {/* Step 1 - Source Configuration */}
            <div className="space-y-6">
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
                  <Select defaultValue="hubspot">
                    <SelectTrigger id="source-platform" className="bg-slate-50/50">
                      <SelectValue placeholder="Select Platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hubspot">HubSpot CRM</SelectItem>
                      <SelectItem value="salesforce">Salesforce</SelectItem>
                      <SelectItem value="mysql">MySQL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-4 space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <div className="flex-1 h-px bg-slate-100" />
                    HubSpot Authentication
                    <div className="flex-1 h-px bg-slate-100" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="account-id" className="text-xs font-bold uppercase tracking-tight text-slate-500">Account ID</Label>
                    <Input id="account-id" placeholder="HS-8821-XXXX" className="bg-slate-50/50" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="app-token" className="text-xs font-bold uppercase tracking-tight text-slate-500">Private App Token</Label>
                    <Input id="app-token" placeholder="pat-na1-xxxxxxxxxxxxxxxxxxxx" className="bg-slate-50/50" />
                  </div>

                  <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold gap-2">
                    <CheckSquare className="h-4 w-4" /> Test Connection
                  </Button>

                  <Badge className="w-full justify-center bg-teal-500 hover:bg-teal-600 text-white py-1.5 border-none font-bold text-xs">
                    Connected - 14,230 Contacts found
                  </Badge>
                </div>

                <div className="pt-8 space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Future Sources (extensibility)
                  </div>
                  <div className="grid gap-3">
                    {["Marketo", "Salesforce Marketing Cloud", "Mailchimp"].map((source) => (
                      <div key={source} className="flex items-center space-x-2">
                        <Checkbox id={source.toLowerCase().replace(/\s/g, "-")} />
                        <label
                          htmlFor={source.toLowerCase().replace(/\s/g, "-")}
                          className="text-sm font-semibold text-slate-600 cursor-pointer"
                        >
                          {source}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 - Target Configuration */}
            <div className="space-y-6">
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
                  <Input id="api-key" placeholder="rsk_live_xxxxxxxxxxxx" className="bg-slate-50/50" />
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
          </div>

          {/* Footer Actions */}
          <div className="pt-10 flex justify-end gap-4 border-t">
            <Button variant="ghost" className="bg-indigo-500 text-white hover:bg-indigo-600 px-8 font-bold">
              Cancel
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-white px-8 font-bold">
              Next: Entity Selection
            </Button>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
