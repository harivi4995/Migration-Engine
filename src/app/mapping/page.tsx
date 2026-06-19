"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { 
  ArrowRight, 
  Plus, 
  Trash2, 
  Database, 
  ArrowLeftRight,
  Settings2,
  Type,
  Hash,
  Calendar as CalendarIcon
} from "lucide-react"
import { useState } from "react"
import { Input } from "@/components/ui/input"

const fieldTypes = [
  { label: "String", icon: Type, color: "text-blue-500" },
  { label: "Number", icon: Hash, color: "text-green-500" },
  { label: "DateTime", icon: CalendarIcon, color: "text-orange-500" },
]

export default function MappingPage() {
  const [mappings, setMappings] = useState([
    { id: 1, source: "user_id", target: "external_id", type: "String", transform: "Trim Whitespace" },
    { id: 2, source: "created_at", target: "timestamp", type: "DateTime", transform: "To ISO 8601" },
    { id: 3, source: "price_cents", target: "amount", type: "Number", transform: "Divide by 100" },
  ])

  const addMapping = () => {
    setMappings([...mappings, { id: Date.now(), source: "", target: "", type: "String", transform: "None" }])
  }

  const removeMapping = (id: number) => {
    setMappings(mappings.filter(m => m.id !== id))
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight">Configurable Field Mapping</h1>
        </header>
        
        <main className="flex-1 p-8 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Global Transformation Rules</CardTitle>
                  <CardDescription>Define how data transforms between your source and target systems.</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border text-xs font-semibold">
                    <Database className="h-3.5 w-3.5 text-primary" /> MySQL Source
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border text-xs font-semibold">
                    <Database className="h-3.5 w-3.5 text-accent" /> Snowflake Target
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  <div className="col-span-3">Source Field</div>
                  <div className="col-span-1"></div>
                  <div className="col-span-3">Target Field</div>
                  <div className="col-span-2">Type</div>
                  <div className="col-span-2">Transformation</div>
                  <div className="col-span-1 text-right"></div>
                </div>
                
                {mappings.map((mapping) => (
                  <div key={mapping.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center group hover:bg-slate-50/80 transition-colors">
                    <div className="col-span-3">
                      <Input 
                        defaultValue={mapping.source} 
                        className="font-code text-xs h-9" 
                        placeholder="e.g. user_email"
                      />
                    </div>
                    <div className="col-span-1 flex justify-center">
                      <ArrowLeftRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                    </div>
                    <div className="col-span-3">
                      <Input 
                        defaultValue={mapping.target} 
                        className="font-code text-xs h-9"
                        placeholder="e.g. email_address"
                      />
                    </div>
                    <div className="col-span-2">
                      <Select defaultValue={mapping.type}>
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {fieldTypes.map(t => (
                            <SelectItem key={t.label} value={t.label}>
                              <div className="flex items-center gap-2">
                                <t.icon className={`h-3.5 w-3.5 ${t.color}`} />
                                {t.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Select defaultValue={mapping.transform}>
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="None">None</SelectItem>
                          <SelectItem value="Trim Whitespace">Trim Whitespace</SelectItem>
                          <SelectItem value="To ISO 8601">To ISO 8601</SelectItem>
                          <SelectItem value="Divide by 100">Divide by 100</SelectItem>
                          <SelectItem value="UPPERCASE">UPPERCASE</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-1 text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-slate-400 hover:text-destructive transition-colors"
                        onClick={() => removeMapping(mapping.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <div className="px-6 py-4 bg-slate-50 border-t flex items-center justify-between">
              <Button variant="outline" size="sm" className="gap-2 font-semibold" onClick={addMapping}>
                <Plus className="h-4 w-4" /> Add Field Mapping
              </Button>
              <div className="flex gap-3">
                <Button variant="ghost" size="sm" className="font-semibold text-slate-500">Reset Changes</Button>
                <Button size="sm" className="gap-2 font-bold px-6">
                  <Settings2 className="h-4 w-4" /> Save Mapping Schema
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}