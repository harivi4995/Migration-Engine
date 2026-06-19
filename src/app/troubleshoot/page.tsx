"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { 
  Sparkles, 
  Terminal as TerminalIcon, 
  ShieldAlert, 
  Loader2,
  CheckCircle2,
  AlertTriangle
} from "lucide-react"
import { useState } from "react"
import { aiErrorTroubleshooting, type AIErrorTroubleshootingOutput } from "@/ai/flows/ai-error-troubleshooting-flow"

export default function TroubleshootPage() {
  const [log, setLog] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AIErrorTroubleshootingOutput | null>(null)

  const handleAnalysis = async () => {
    if (!log.trim()) return
    setLoading(true)
    try {
      const output = await aiErrorTroubleshooting({
        migrationLog: log,
        migrationStatus: "Failed"
      })
      setResult(output)
    } catch (error) {
      console.error("AI Analysis failed:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight">AI Error Troubleshooting</h1>
        </header>
        
        <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card className="border-none shadow-sm h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TerminalIcon className="h-5 w-5 text-primary" />
                  Incident Log Input
                </CardTitle>
                <CardDescription>
                  Paste the failed migration log output below for deep analysis.
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[calc(100%-140px)]">
                <Textarea 
                  placeholder="[ERROR] 2023-10-12 14:22:01 ... Fatal error: Destination peer connection timed out after 30000ms. Retrying... max attempts reached." 
                  className="font-code text-xs h-full min-h-[300px] bg-slate-900 text-slate-100 border-slate-700 resize-none"
                  value={log}
                  onChange={(e) => setLog(e.target.value)}
                />
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={handleAnalysis} 
                  disabled={loading || !log} 
                  className="w-full gap-2 font-bold bg-primary text-white"
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing Log...</>
                  ) : (
                    <><Sparkles className="h-4 w-4" /> Run AI Diagnosis</>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="space-y-6">
            {result ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="border-none shadow-sm border-l-4 border-l-primary">
                  <CardHeader>
                    <CardTitle className="text-primary flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5" /> Root Cause Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-slate-700 font-medium bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                      {result.rootCause}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-accent flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5" /> Resolution Steps
                    </CardTitle>
                    <CardDescription>Follow these actionable steps to fix the issue.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {result.resolutionSteps.map((step, i) => (
                        <li key={i} className="flex gap-3 text-sm text-slate-600">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-50 text-accent flex items-center justify-center font-bold text-xs border border-teal-100">
                            {i + 1}
                          </div>
                          <span className="pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="border-none shadow-sm h-full flex flex-col items-center justify-center text-center p-12 bg-slate-50/50 border-2 border-dashed border-slate-200">
                <div className="p-4 rounded-full bg-slate-100 mb-4">
                  <Sparkles className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="font-semibold text-lg text-slate-900">Analysis Pending</h3>
                <p className="text-sm text-slate-500 max-w-[280px] mt-2">
                  Provide a log input on the left to generate an automated root-cause analysis report.
                </p>
              </Card>
            )}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}