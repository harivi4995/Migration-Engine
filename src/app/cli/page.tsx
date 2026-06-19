"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { useEffect, useRef, useState } from "react"
import { Terminal as TerminalIcon, ShieldCheck, Cpu } from "lucide-react"

export default function CliPage() {
  const [history, setHistory] = useState<string[]>([
    "MigraFlow Engine v2.4.0 (Build 9928) - Operational",
    "System: Core Runtime 1.18.2, Engine ID: mfe-node-01",
    "Security: Auth context loaded for user 'admin_root'",
    "Type 'help' for a list of available commands.",
    ""
  ])
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [history])

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const cmd = input.trim().toLowerCase()
    let response = ""

    if (cmd === "help") {
      response = "Available commands: help, status, list, restart [id], clear, whoami"
    } else if (cmd === "status") {
      response = "Runtime: OK | Active Migrations: 4 | Load: 12% | Network Latency: 4ms"
    } else if (cmd === "list") {
      response = "MIG-2026-001: ACTIVE | MIG-2026-002: COMPLETED | MIG-2026-003: FAILED | MIG-2026-004: ACTIVE"
    } else if (cmd === "whoami") {
      response = "admin_root @ mfe-node-01 (Role: Superuser)"
    } else if (cmd === "clear") {
      setHistory([])
      setInput("")
      return
    } else {
      response = `Command not recognized: ${cmd}. Type 'help' for options.`
    }

    setHistory([...history, `> ${input}`, response])
    setInput("")
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight">CLI Engine Console</h1>
          <div className="ml-auto flex items-center gap-4 text-xs font-semibold text-muted-foreground">
             <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded border">
               <Cpu className="h-3.5 w-3.5" /> 1.2 GB RAM
             </div>
             <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded border">
               <ShieldCheck className="h-3.5 w-3.5 text-green-600" /> Secure Mode
             </div>
          </div>
        </header>
        
        <main className="flex-1 p-6 bg-slate-900 overflow-hidden flex flex-col m-8 rounded-xl shadow-2xl ring-1 ring-slate-800">
          <div className="flex items-center gap-2 mb-4 text-slate-400 border-b border-slate-800 pb-3">
            <TerminalIcon className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest font-headline">Interactive Engine Runtime Shell</span>
          </div>

          <div className="flex-1 overflow-y-auto font-code text-[13px] leading-relaxed text-slate-300 custom-scrollbar pr-4">
            {history.map((line, i) => (
              <div key={i} className={line.startsWith(">") ? "text-primary font-bold" : ""}>
                {line}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleCommand} className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-3">
            <span className="text-accent font-bold font-code text-sm tracking-tight">migraflow ~ %</span>
            <input
              type="text"
              className="flex-1 bg-transparent border-none outline-none text-slate-200 font-code text-sm caret-primary"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
          </form>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
