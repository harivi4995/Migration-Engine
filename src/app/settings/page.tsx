
"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Save, Shield, Database, Bell, Cpu, Globe } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function SettingsPage() {
  const { toast } = useToast()

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Global engine configurations have been updated successfully.",
    })
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6 bg-white shadow-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline tracking-tight text-slate-800">Engine Settings</h1>
        </header>

        <main className="flex-1 p-8 max-w-5xl mx-auto w-full">
          <Tabs defaultValue="general" className="space-y-8">
            <TabsList className="bg-slate-100 p-1">
              <TabsTrigger value="general" className="gap-2 font-bold text-xs uppercase tracking-wider">
                <Globe className="h-3.5 w-3.5" /> General
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-2 font-bold text-xs uppercase tracking-wider">
                <Shield className="h-3.5 w-3.5" /> Security
              </TabsTrigger>
              <TabsTrigger value="performance" className="gap-2 font-bold text-xs uppercase tracking-wider">
                <Cpu className="h-3.5 w-3.5" /> Performance
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2 font-bold text-xs uppercase tracking-wider">
                <Bell className="h-3.5 w-3.5" /> Notifications
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-6">
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Global Identification</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-slate-400">Node Name</Label>
                      <Input defaultValue="mfe-node-01" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-slate-400">Environment Tag</Label>
                      <Input defaultValue="Production" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-400">Default Output Directory</Label>
                    <Input defaultValue="/var/migraflow/output" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Regional Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base font-bold">Auto-Sync Timezones</Label>
                      <p className="text-xs text-slate-500">Normalize all timestamps to UTC during migration.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">Encryption & Auth</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                   <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base font-bold">Audit Logging</Label>
                      <p className="text-xs text-slate-500">Maintain detailed logs for every field-level change.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base font-bold">FIPS Compliance Mode</Label>
                      <p className="text-xs text-slate-500">Enforce FIPS-140-2 encryption standards globally.</p>
                    </div>
                    <Switch />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <div className="flex justify-end pt-6">
              <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 text-white font-bold gap-2 px-8">
                <Save className="h-4 w-4" /> Save Global Configuration
              </Button>
            </div>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
