"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { Sparkles, ArrowRight, Mail, Phone, User, Calendar, Shield, MapPin, Building2, Ticket, Lock } from "lucide-react"
import Navbar from "../../components/Navbar"
import axios from "axios"
import { API_BASE_URL } from "@/lib/api"

const SignUp: React.FC = () => {
  const router = useRouter()
  const [showOtpInput, setShowOtpInput] = useState(false)
  const [timer, setTimer] = useState(300)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (showOtpInput && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000)
    }
    return () => clearInterval(interval)
  }, [showOtpInput, timer])

  const handleSendOtp = () => {
    setShowOtpInput(true)
    setTimer(300)
  }

  const [errorObj, setErrorObj] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorObj(null)
    
    const formData = new FormData(e.currentTarget)
    const payload = Object.fromEntries(formData.entries())
    
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/signup`, payload)
      // On success, redirect to login
      router.push("/login")
    } catch (error: any) {
      console.error(error)
      setErrorObj(error.response?.data?.error || "An error occurred during sign up.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4 flex flex-col items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-2xl"
        >
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black mb-4 tracking-tighter">
              Create Your <span className="text-gradient">Portal</span>
            </h1>
            <p className="text-gray-500 font-medium">Join the AwaazAI ecosystem for faster resolutions.</p>
          </div>

          <div className="glass p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Sparkles className="w-32 h-32" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { id: "username", label: "Username", icon: User, placeholder: "johndoe_ai" },
                  { id: "email", label: "Email", icon: Mail, type: "email", placeholder: "john@example.com" },
                  { id: "password", label: "Password", icon: Lock, type: "password", placeholder: "••••••••" },
                  { id: "phone", label: "Phone", icon: Phone, type: "tel", placeholder: "+91 00000 00000" },
                  { id: "aadhar", label: "Aadhar", icon: Shield, placeholder: "1234 5678 9012" },
                  { id: "dob", label: "DOB", icon: Calendar, type: "date" },
                  { id: "city", label: "City", icon: MapPin, placeholder: "Lucknow" },
                ].map((field) => (
                  <div key={field.id} className="space-y-2">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                      <field.icon className="w-3 h-3 text-primary" />
                      {field.label}
                    </label>
                    <input
                      id={field.id}
                      name={field.id}
                      type={field.type || "text"}
                      required
                      placeholder={field.placeholder}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                    />
                  </div>
                ))}
                
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <Building2 className="w-3 h-3 text-primary" />
                    District
                  </label>
                  <input
                    id="district"
                    name="district"
                    required
                    placeholder="Enter your district"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-4 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="w-full md:w-auto px-8 py-4 bg-white/5 rounded-2xl font-bold border border-white/10 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                >
                  <Ticket className="w-4 h-4 text-primary" />
                  {showOtpInput ? "Resend OTP" : "Send OTP"}
                </button>

                <AnimatePresence>
                  {showOtpInput && (
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex-1 w-full"
                    >
                      <input
                        type="text"
                        placeholder="ENTER 6-DIGIT OTP"
                        className="w-full bg-white/5 border border-primary/30 rounded-2xl py-4 px-6 text-center tracking-[0.2em] focus:outline-none font-black"
                      />
                      <p className="text-[10px] text-gray-500 mt-2 text-center font-bold tracking-widest">
                        CODE EXPIRES IN {Math.floor(timer / 60)}:{timer % 60 < 10 ? "0" : ""}{timer % 60}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {errorObj && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm p-4 rounded-xl flex items-center justify-center font-bold">
                  {errorObj}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-2 shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSubmitting ? "Processing..." : "Create Account"}
                {!isSubmitting && <ArrowRight className="w-5 h-5" />}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-gray-500 font-medium">Already part of AwaazAI? <a href="/login" className="text-primary font-bold hover:underline">Log In</a></p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default SignUp
