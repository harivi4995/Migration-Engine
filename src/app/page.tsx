import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  BarChart3, 
  TrendingUp,
  Clock,
  ArrowRight,
  ShieldAlert
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Dashboard() {
  const stats = [
    { label: "Total Jobs", value: "1,284", icon: BarChart3, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Active Jobs", value: "12", icon: Activity, color: "text-accent", bg: "bg-teal-100" },
    { label: "Completed", value: "1,245", icon: CheckCircle2, color: "text-green-600", bg: "bg-green-100" },
    { label: "Failed", value: "27", icon: AlertCircle, color: "text-red-600", bg: "bg-red-100" },
  ]

  const recentEvents = [
    { title: "MySQL to PostgreSQL Migration", status: "In Progress", progress: 68, time: "Started 14m ago" },
    { title: "User Profile Sync", status: "Completed", progress: 100, time: "Finished 2h ago" },
    { title: "Legacy ERP Data Fetch", status: "Failed", progress: 42, time: "Crashed 5h ago" },
  ]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight">Live Migration Dashboard</h1>
          <div className="ml-auto flex items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              Engine Online
            </span>
          </div>
        </header>
        
        <main className="flex-1 space-y-6 p-8">
          {/* Quick Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.label} className="border-none shadow-sm overflow-hidden group">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bg} ${stat.color} transition-transform group-hover:scale-110`}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-green-500 font-medium">+12%</span> from last week
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-7">
            {/* Real-time Status Area */}
            <Card className="md:col-span-4 border-none shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-headline">Active Migration Monitors</CardTitle>
                    <CardDescription>Real-time throughput and progress monitoring</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/migrations" className="gap-2">
                      View all <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {recentEvents.map((job) => (
                    <div key={job.title} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{job.title}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          job.status === "Completed" ? "bg-green-100 text-green-700" :
                          job.status === "Failed" ? "bg-red-100 text-red-700" :
                          "bg-blue-100 text-blue-700"
                        }`}>
                          {job.status}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ease-in-out ${
                            job.status === "Failed" ? "bg-red-500" : 
                            job.status === "Completed" ? "bg-green-500" : "bg-primary animate-pulse"
                          }`}
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-muted-foreground font-medium">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {job.time}
                        </span>
                        <span>{job.progress}% Synchronized</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions / Info Card */}
            <Card className="md:col-span-3 border-none shadow-sm bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="font-headline">System Intelligence</CardTitle>
                <CardDescription className="text-primary-foreground/70">Automatic anomaly detection enabled</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-white/10 rounded-lg border border-white/10">
                  <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4" /> Potential Bottleneck
                  </h4>
                  <p className="text-xs text-white/80 leading-relaxed">
                    Detected high latency on PostgreSQL Target Destination in region us-east-1. Automating fallback procedure.
                  </p>
                </div>
                <div className="space-y-2 pt-4">
                  <Button variant="secondary" className="w-full justify-start font-medium" asChild>
                    <Link href="/troubleshoot">Launch AI Troubleshooter</Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent border-white/20 hover:bg-white/10 text-white font-medium">
                    Configure Data Rules
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
