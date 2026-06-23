"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Search, 
  ArrowLeft, 
  Download, 
  Filter, 
  CheckCircle2, 
  AlertCircle,
  Database,
  FileText
} from "lucide-react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { useState, useMemo, Suspense } from "react"

function AuditContent() {
  const params = useParams()
  const router = useRouter()
  const migrationId = params.id as string
  const [searchTerm, setSearchTerm] = useState("")

  const auditRecords = [
    { id: "LP-0023", type: "Landing Page", name: "Spring Collection", status: "SUCCESS", timestamp: "14:22:01", size: "25 KB" },
    { id: "FM-0912", type: "Form", name: "Contact Us v2", status: "SUCCESS", timestamp: "14:21:55", size: "4 KB" },
    { id: "EM-2201", type: "Email Template", name: "Monthly Newsletter", status: "SUCCESS", timestamp: "14:21:40", size: "22 KB" },
    { id: "LP-0022", type: "Landing Page", name: "Winter Promo", status: "FAIL", timestamp: "14:21:32", error: "Missing Target Tag ID", size: "8 KB" },
    { id: "EM-2202", type: "Email Template", name: "Welcome Series 1", status: "FAIL", timestamp: "14:21:15", error: "Invalid Asset URL Reference", size: "18 KB" },
    { id: "LP-0024", type: "Landing Page", name: "Early Access", status: "SUCCESS", timestamp: "14:21:02", size: "12 KB" },
    { id: "FM-0913", type: "Form", name: "Lead Gen v1", status: "SUCCESS", timestamp: "14:20:45", size: "5 KB" },
    { id: "EM-2203", type: "Email Template", name: "Promo Flash Sale", status: "SUCCESS", timestamp: "14:20:30", size: "15 KB" },
  ]

  const filteredRecords = useMemo(() => {
    return auditRecords.filter(r => 
      r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm])

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
        <SidebarTrigger />
        <Button variant="ghost" size="sm" className="gap-2 font-bold text-slate-500" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" /> Back to Console
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="outline" className="font-bold border-slate-200">{migrationId}</Badge>
        </div>
      </header>

      <main className="flex-1 p-8 space-y-8 max-w-6xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-black tracking-tight text-slate-900">Record Audit Trail</h2>
            <p className="text-sm text-slate-500 font-medium">Detailed item-level processing logs for this migration job.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 font-bold">
              <Filter className="h-4 w-4" /> Filter By Entity
            </Button>
            <Button variant="outline" className="gap-2 font-bold">
              <Download className="h-4 w-4" /> Export JSON
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Records</p>
              <p className="text-2xl font-black text-slate-900">12,430</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Successfully Synced</p>
              <p className="text-2xl font-black text-slate-900">12,361</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Failed / Flagged</p>
              <p className="text-2xl font-black text-slate-900">69</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by ID or Record Name..." 
              className="pl-10 bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider w-[120px]">Record ID</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Entity Type</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Item Name</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Status</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider">Size</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-wider text-right">Processed At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="font-code text-xs font-bold text-primary">{record.id}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] font-bold uppercase bg-slate-50 text-slate-500 border-slate-200">
                        {record.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-slate-900">{record.name}</span>
                        {record.error && (
                          <span className="text-[10px] text-red-600 font-medium flex items-center gap-1">
                            <AlertCircle className="h-2.5 w-2.5" /> {record.error}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={record.status === 'SUCCESS' ? 'bg-teal-500 text-white' : 'bg-red-500 text-white'}>
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[11px] font-medium text-slate-400 font-code">{record.size}</TableCell>
                    <TableCell className="text-right text-[11px] font-medium text-slate-500 font-code">{record.timestamp}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </SidebarInset>
  )
}

export default function RecordAuditPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Audit Data...</div>}>
        <AuditContent />
      </Suspense>
    </SidebarProvider>
  )
}
