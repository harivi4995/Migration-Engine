"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Database, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { mockLogin } from "@/firebase"

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const form = e.target as HTMLFormElement
    const emailInput = form.querySelector('input[type="email"]') as HTMLInputElement
    const email = emailInput?.value || "operator@company.com"

    // Simple simulated authentication
    setTimeout(() => {
      mockLogin(email)
      toast({ 
        title: "Success", 
        description: "Authentication successful. Accessing dashboard." 
      })
      router.push("/")
    }, 1000)
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 bg-primary rounded-lg flex items-center justify-center text-white mb-4 shadow-sm">
            <Database className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">MigraFlow Engine</h1>
          <p className="text-slate-500 text-sm">Enterprise Data Mobility</p>
        </div>

        <Card className="border-slate-200 shadow-xl bg-white">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b bg-transparent h-12">
              <TabsTrigger value="login" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-semibold">Login</TabsTrigger>
              <TabsTrigger value="signup" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-semibold">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="p-6 pt-2">
              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input id="email" type="email" placeholder="name@company.com" required />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password">Password</Label>
                    <Button variant="link" size="sm" className="p-0 h-auto text-xs">Forgot password?</Button>
                  </div>
                  <Input id="password" type="password" placeholder="••••••••" required />
                </div>
                <Button className="w-full font-bold" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="p-6 pt-2">
              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-email">Email address</Label>
                  <Input id="new-email" type="email" placeholder="name@company.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">Create Password</Label>
                  <Input id="new-password" type="password" placeholder="Minimum 8 characters" required />
                </div>
                <Button className="w-full font-bold" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}
