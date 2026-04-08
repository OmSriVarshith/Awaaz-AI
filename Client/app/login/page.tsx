"use client"

import React, { useState, useEffect, Suspense } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter, useSearchParams } from "next/navigation"
import { 
  X, Sparkles, User, Lock, ArrowRight, ShieldCheck, Mail, AlertCircle, 
  Terminal, ShieldAlert, Cpu, Fingerprint, Command
} from "lucide-react"
import axios from "axios"
import Link from "next/link"

import { API_BASE_URL } from "@/lib/api"

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialMode = searchParams.get("mode") === "admin" ? "admin" : "citizen"
  
  const [formData, setFormData] = useState({ username: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"citizen" | "admin">(initialMode)
  const [isHovered, setIsHovered] = useState(false)

  // Particle effect state
  const [particles, setParticles] = useState<{ x: number, y: number, size: number }[]>([])

  useEffect(() => {
    // Generate some background particles for "Super" feel
    const newParticles = Array.from({ length: 20 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1
    }))
    setParticles(newParticles)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, formData)
      
      if (response.data.token) {
        localStorage.setItem("awaaz_token", response.data.token)
        localStorage.setItem("awaaz_user", JSON.stringify(response.data.user))
        
        // Success Animation then redirect
        if (response.data.user.role === "admin") {
          router.push("/dashboard")
        } else {
          router.push("/track-complaint")
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Neural Link Failed. Check server status.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse [animation-delay:2s]" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* Floating Particles */}
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-primary/30 blur-[1px]"
          animate={{
            y: [0, -20, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-[480px] z-10"
      >
        {/* Logo Section */}
        <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-3 group px-6 py-2 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/50 transition-all">
                <div className="w-10 h-10 bg-gradient-to-tr from-primary to-indigo-600 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20">
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-black tracking-tighter">
                    AWAAZ<span className="text-primary italic">AI</span>
                </span>
            </Link>
        </div>

        <div className="bg-white/5 backdrop-blur-3xl rounded-[2.5rem] border border-white/10 p-2 shadow-2xl overflow-hidden">
          {/* Internal Tab Switcher */}
          <div className="flex p-2 gap-2 bg-black/40 rounded-[2rem] mb-2">
            <button 
              onClick={() => setActiveTab("citizen")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-[1.5rem] text-sm font-bold transition-all ${activeTab === "citizen" ? "bg-primary text-white shadow-lg shadow-primary/30" : "text-gray-500 hover:text-white"}`}
            >
              <User className="w-4 h-4" />
              Citizen Login
            </button>
            <button 
              onClick={() => setActiveTab("admin")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-[1.5rem] text-sm font-bold transition-all ${activeTab === "admin" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-gray-500 hover:text-white"}`}
            >
              <ShieldAlert className="w-4 h-4" />
              Super Admin
            </button>
          </div>

          <div className="p-8 pt-6">
            <div className="mb-8">
              <h2 className="text-3xl font-black tracking-tighter mb-2">
                {activeTab === "citizen" ? "Secure " : "Master "}
                <span className={activeTab === "citizen" ? "text-primary italic" : "text-indigo-500 italic"}>Login</span>
              </h2>
              <p className="text-gray-400 font-medium">
                {activeTab === "citizen" 
                  ? "Access your personal grievance dashboard" 
                  : "Terminal access for system administrators"}
              </p>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm flex gap-3 items-center"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="font-bold">{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] px-1">Identity Token</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-primary transition-colors" />
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    placeholder={activeTab === "citizen" ? "Username or Citizen ID" : "Root Username"}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-gray-700 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] px-1">Access Protocol</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-primary transition-colors" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-gray-700 font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-bold px-1">
                <label className="flex items-center gap-2 text-gray-500 cursor-pointer hover:text-gray-300 transition-colors">
                  <input type="checkbox" className="w-4 h-4 rounded border-white/10 bg-black/40 text-primary focus:ring-0" />
                  Remember Terminal
                </label>
                <Link href="#" className="text-primary hover:text-primary/80">Reset Protocol?</Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`w-full relative group overflow-hidden py-4 rounded-2xl font-black text-lg transition-all active:scale-95 disabled:opacity-50 mt-4 ${activeTab === "citizen" ? "bg-primary" : "bg-indigo-600"}`}
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      {activeTab === "citizen" ? "Establish Link" : "Grant Authorization"}
                      <ArrowRight className={`w-5 h-5 transition-transform duration-300 ${isHovered ? 'translate-x-1' : ''}`} />
                    </>
                  )}
                </div>
                {/* Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] transition-transform" />
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-white/5 flex flex-col gap-4">
                <div className="flex items-center justify-center gap-4 text-gray-500">
                    <div className="h-px flex-1 bg-white/5" />
                    <span className="text-[10px] uppercase tracking-[0.3em] font-black">Secure Verification</span>
                    <div className="h-px flex-1 bg-white/5" />
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-[10px] font-black uppercase tracking-widest text-gray-500">
                    <div className="flex items-center gap-2 bg-white/5 p-3 rounded-xl">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        AES-256
                    </div>
                    <div className="flex items-center gap-2 bg-white/5 p-3 rounded-xl">
                        <Fingerprint className="w-4 h-4 text-blue-500" />
                        Bio-Auth
                    </div>
                </div>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-gray-500 text-sm font-medium">
          New to the system? <Link href="/signup" className="text-white hover:text-primary transition-colors font-bold underline underline-offset-4 decoration-primary/30">Apply for Secure ID</Link>
        </p>
      </motion.div>

      <style jsx global>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
        .glass {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }
      `}</style>
    </div>
  )
}

export default function SuperLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">Initializing Link...</div>}>
      <LoginContent />
    </Suspense>
  )
}
