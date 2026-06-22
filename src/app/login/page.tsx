
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Database, Github, Chrome, Loader2, ArrowRight, ShieldCheck, KeyRound } from "lucide-react"
import { useAuth } from "@/firebase"
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  GithubAuthProvider,
  sendPasswordResetEmail
} from "firebase/auth"
import { useToast } from "@/hooks/use-toast"

export default function LoginPage() {
  const router = useRouter()
  const { auth } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")

  const handleEmailLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!auth) return
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const loginEmail = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      await signInWithEmailAndPassword(auth, loginEmail, password)
      toast({ title: "Welcome Back", description: "Authentication successful. Accessing engine..." })
      router.push("/")
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Login Failed", 
        description: error.message || "Invalid credentials. Please try again." 
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!auth) return
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const signupEmail = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      await createUserWithEmailAndPassword(auth, signupEmail, password)
      toast({ title: "Account Created", description: "Welcome to MigraFlow. Initializing your environment..." })
      router.push("/")
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Registration Failed", 
        description: error.message 
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSocialLogin = async (provider: 'google' | 'github') => {
    if (!auth) return
    setLoading(true)
    const authProvider = provider === 'google' ? new GoogleAuthProvider() : new GithubAuthProvider()
    try {
      await signInWithPopup(auth, authProvider)
      router.push("/")
    } catch (error: any) {
      toast({ variant: "destructive", title: "SSO Failed", description: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    if (!email) {
      toast({ 
        variant: "destructive",
        title: "Missing Information", 
        description: "Please enter your email address first to reset your token." 
      })
      return
    }
    if (!auth) return
    setLoading(true)
    try {
      await sendPasswordResetEmail(auth, email)
      toast({ 
        title: "Recovery Sent", 
        description: "A secure reset link has been dispatched to your corporate email." 
      })
    } catch (error: any) {
      toast({ variant: "destructive", title: "Reset Error", description: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-[400px] z-10 px-4">
        <div className="flex flex-col items-center mb-8 space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-xl shadow-primary/20 ring-1 ring-white/20">
            <Database className="h-7 w-7" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-black tracking-tight text-white font-headline uppercase">MigraFlow Engine</h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Enterprise Data Mobility</p>
          </div>
        </div>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-900 border border-slate-800 mb-6 p-1">
            <TabsTrigger value="signin" className="text-xs font-bold uppercase data-[state=active]:bg-slate-800 data-[state=active]:text-white">Sign In</TabsTrigger>
            <TabsTrigger value="signup" className="text-xs font-bold uppercase data-[state=active]:bg-slate-800 data-[state=active]:text-white">New User</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="animate-in fade-in zoom-in-95 duration-300">
            <Card className="bg-slate-900 border-slate-800 shadow-2xl">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-bold text-white">Access Portal</CardTitle>
                <CardDescription className="text-slate-400 text-xs">Enter your credentials to manage active migrations.</CardDescription>
              </CardHeader>
              <form onSubmit={handleEmailLogin}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500" htmlFor="email">Work Email</Label>
                    <Input 
                      id="email" 
                      name="email" 
                      type="email" 
                      required 
                      className="bg-slate-950 border-slate-800 text-white placeholder:text-slate-700" 
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500" htmlFor="password">Security Token</Label>
                      <Button 
                        variant="link" 
                        type="button"
                        className="text-[10px] h-auto p-0 text-slate-500 font-bold uppercase hover:text-primary"
                        onClick={handleForgotPassword}
                      >
                        Forgot Token?
                      </Button>
                    </div>
                    <Input id="password" name="password" type="password" required className="bg-slate-950 border-slate-800 text-white placeholder:text-slate-700" placeholder="••••••••" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="remember" className="border-slate-700 data-[state=checked]:bg-primary" />
                    <label htmlFor="remember" className="text-xs font-medium text-slate-400 leading-none cursor-pointer">Stay authenticated for 7 days</label>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-11" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><ShieldCheck className="mr-2 h-4 w-4" /> Initialize Session</>}
                  </Button>
                  
                  <div className="relative w-full">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-slate-800" />
                    </div>
                    <div className="relative flex justify-center text-[10px] uppercase font-bold">
                      <span className="bg-slate-900 px-2 text-slate-500">Or SSO Login</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full">
                    <Button variant="outline" type="button" className="border-slate-800 bg-transparent text-slate-300 hover:bg-slate-800" onClick={() => handleSocialLogin('google')}>
                      <Chrome className="mr-2 h-4 w-4" /> Google
                    </Button>
                    <Button variant="outline" type="button" className="border-slate-800 bg-transparent text-slate-300 hover:bg-slate-800" onClick={() => handleSocialLogin('github')}>
                      <Github className="mr-2 h-4 w-4" /> GitHub
                    </Button>
                  </div>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="signup" className="animate-in fade-in zoom-in-95 duration-300">
            <Card className="bg-slate-900 border-slate-800 shadow-2xl">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-bold text-white">Provision Access</CardTitle>
                <CardDescription className="text-slate-400 text-xs">Register new operator credentials for the engine.</CardDescription>
              </CardHeader>
              <form onSubmit={handleSignUp}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500" htmlFor="new-email">Corporate Email</Label>
                    <Input id="new-email" name="email" type="email" required className="bg-slate-950 border-slate-800 text-white placeholder:text-slate-700" placeholder="name@company.com" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500" htmlFor="new-password">Secure Password</Label>
                    <Input id="new-password" name="password" type="password" required className="bg-slate-950 border-slate-800 text-white placeholder:text-slate-700" placeholder="Minimum 8 characters" />
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-blue-500/5 rounded border border-blue-500/10">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-[10px] text-slate-400 font-medium leading-relaxed">
                      By registering, you agree to comply with enterprise data handling policies and security protocols.
                    </span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full bg-accent hover:bg-accent/90 text-white font-bold h-11" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Register Account <ArrowRight className="ml-2 h-4 w-4" /></>}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-8 flex items-center justify-center gap-4 text-slate-600">
          <div className="flex flex-col items-center">
            <p className="text-[10px] font-bold uppercase tracking-widest">Engine Version</p>
            <p className="text-[9px] font-medium">2.4.0-PROD</p>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="flex flex-col items-center">
            <p className="text-[10px] font-bold uppercase tracking-widest">Security State</p>
            <p className="text-[9px] font-medium text-green-500 flex items-center gap-1">
              <KeyRound className="h-2 w-2" /> FIPS 140-2
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
