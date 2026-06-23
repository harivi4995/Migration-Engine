
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts"
import { 
  Download, 
  Calendar, 
  TrendingUp, 
  Database, 
  Activity, 
  AlertCircle,
  CheckCircle2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query } from "firebase/firestore"
import { useMemo } from "react"

const throughputData = [
  { name: "00:00", value: 400 },
  { name: "04:00", value: 300 },
  { name: "08:00", value: 600 },
  { name: "12:00", value: 800 },
  { name: "16:00", value: 500 },
  { name: "20:00", value: 900 },
  { name: "23:59", value: 700 },
]

export default function ReportsPage() {
  const db = useFirestore()
  const migrationsQuery = useMemo(() => query(collection(db, "migrations")), [db])
  const { data: migrations } = useCollection(migrationsQuery)

  const stats = useMemo(() => {
    const data = migrations || []
    
    // Calculate records moved
    const totalRecords = data.reduce((acc, curr) => {
      const match = curr.items?.match(/([\d,]+)/)
      if (match) {
        return acc + parseInt(match[1].replace(/,/g, ''), 10)
      }
      return acc
    }, 0)

    // Calculate success rate
    const completed = data.filter(m => m.status === 'Completed').length
    const failed = data.filter(m => m.status === 'Failed').length
    const totalFinished = completed + failed
    const successRate = totalFinished > 0 ? (completed / totalFinished * 100).toFixed(1) : "100"

    // Mock volume data based on real statuses
    const weeklyData = [
      { name: "Mon", success: Math.floor(totalRecords * 0.15), fail: Math.floor(failed * 10) },
      { name: "Tue", success: Math.floor(totalRecords * 0.1), fail: Math.floor(failed * 5) },
      { name: "Wed", success: Math.floor(totalRecords * 0.2), fail: Math.floor(failed * 15) },
      { name: "Thu", success: Math.floor(totalRecords * 0.15), fail: Math.floor(failed * 8) },
      { name: "Fri", success: Math.floor(totalRecords * 0.2), fail: Math.floor(failed * 20) },
      { name: "Sat", success: Math.floor(totalRecords * 0.1), fail: Math.floor(failed * 2) },
      { name: "Sun", success: Math.floor(totalRecords * 0.1), fail: Math.floor(failed * 1) },
    ]

    return {
      totalRecords,
      successRate,
      weeklyData
    }
  }, [migrations])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm sticky top-0 z-10">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight text-slate-800">System Reports & Analytics</h1>
          <div className="ml-auto flex items-center gap-3">
            <Select defaultValue="7d">
              <SelectTrigger className="w-[180px] h-9">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Time Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">Last 24 Hours</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="q1">Q1 FY2026</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="gap-2 font-bold">
              <Download className="h-4 w-4" /> Export PDF
            </Button>
          </div>
        </header>

        <main className="flex-1 p-8 bg-slate-50/50 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: "Records Moved", value: stats.totalRecords.toLocaleString(), icon: Database, color: "text-blue-600" },
              { label: "Success Rate", value: `${stats.successRate}%`, icon: CheckCircle2, color: "text-teal-600" },
              { label: "Avg Latency", value: "4.2ms", icon: Activity, color: "text-amber-600" },
              { label: "Active Jobs", value: (migrations?.filter(m => m.status === 'Active').length || 0).toString(), icon: TrendingUp, color: "text-primary" },
            ].map((stat) => (
              <Card key={stat.label} className="border-none shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
                      <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-xl bg-slate-50 ${stat.color}`}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Node Throughput (GB/s)</CardTitle>
                <CardDescription>Real-time engine performance over 24h cycle</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={throughputData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke="#2563eb" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Weekly Transfer Volume</CardTitle>
                <CardDescription>Processed records success vs. failure</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="success" fill="#0d9488" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="fail" fill="#e11d48" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Engine Health Baseline</CardTitle>
                  <CardDescription>System stability index across active threads</CardDescription>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-teal-600">
                  <TrendingUp className="h-4 w-4" /> Operational Stable
                </div>
              </div>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={throughputData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="step" dataKey="value" stroke="#0d9488" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
