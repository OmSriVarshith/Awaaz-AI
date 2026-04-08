"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Paperclip, Send, CheckCircle, ArrowRight, ArrowLeft, Sparkles, User, Mail, Phone, MapPin, Calendar, FileText, AlertCircle } from "lucide-react"
import axios from "axios"
import Navbar from "../../components/Navbar"
import { API_BASE_URL } from "@/lib/api"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"

const MapView = dynamic(() => import("../../components/MapView"), { 
  ssr: false,
  loading: () => <div className="h-[300px] w-full bg-white/5 animate-pulse rounded-2xl flex items-center justify-center text-gray-500 font-bold">Loading Map Engine...</div>
})

const FileComplaint = () => {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [error, setError] = useState("")
  const [aiResolution, setAiResolution] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNo: "",
    aadharNumber: "",
    city: "",
    date: new Date().toISOString().split('T')[0],
    description: "",
    location: { latitude: 0, longitude: 0 },
    image: "" as string,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
    const userStr = localStorage.getItem("awaaz_user")
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        setFormData(prev => ({ ...prev, name: user.username || "", email: user.email || "" }))
      } catch (e) {
        console.error("Failed to parse user", e)
      }
    }
  }, [])

  const handleLocationFetch = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData(prev => ({
          ...prev,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }
        }))
      }, (err) => {
        setError("Failed to fetch location. Please enable GPS.")
      })
    } else {
      setError("Geolocation is not supported by your browser.")
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }))
      }
      reader.readAsDataURL(file)
    }
  }

  const nextStep = () => setStep(s => s + 1)
  const prevStep = () => setStep(s => s - 1)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    try {
      const data = {
        name: formData.name,
        email: formData.email,
        phoneNo: formData.phoneNo,
        aadharNumber: formData.aadharNumber,
        city: formData.city,
        date: formData.date,
        description: formData.description,
        location: formData.location,
        image: formData.image,
      }
      
      const response = await axios.post(`${API_BASE_URL}/complaints/create`, data)

      if (response.status === 201) {
        try {
          const aiResponse = await axios.post(`${API_BASE_URL}/ai/resolve`, { description: formData.description });
          setAiResolution(aiResponse.data.resolution);
        } catch (aiErr) {
          console.error("AI Resolution skip:", aiErr);
        }
        setShowSuccess(true)
      }
    } catch (error: any) {
      console.error("Error submitting complaint:", error)
      setError(error.response?.data?.message || error.response?.data?.error || "Submission failed. Please check your network and database server.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-4xl md:text-6xl font-black mb-4 tracking-tighter"
          >
            Resolution <span className="text-primary italic">Starts Here</span>
          </motion.h1>
          <p className="text-gray-500 font-medium">Step {step} of 2: {step === 1 ? "Grievance Details" : "Review & Submit"}</p>
          
          <div className="w-full h-2 bg-white/5 rounded-full mt-8 overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: "50%" }}
              animate={{ width: `${(step / 2) * 100}%` }}
            />
          </div>
        </div>

        <div className="glass p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
          <AnimatePresence mode="wait">
            {isSubmitting ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 flex flex-col items-center justify-center text-center"
              >
                <div className="relative w-20 h-20 mb-8">
                  <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                  <motion.div 
                    className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                </div>
                <h3 className="text-2xl font-black mb-2">Analyzing Grievance...</h3>
                <p className="text-gray-500 font-medium tracking-tight">AI is categorizing your case for the right authorities</p>
              </motion.div>
            ) : showSuccess ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-20 flex flex-col items-center justify-center text-center"
              >
                <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mb-8">
                  <CheckCircle className="w-12 h-12 text-emerald-400" />
                </div>
                <h3 className="text-3xl font-black mb-4">Submission Successful!</h3>
                <p className="text-gray-400 font-medium mb-6 max-w-sm mx-auto tracking-tight leading-relaxed">
                  Your voice has been recorded. Authorities have been alerted and AwaazAI is processing your resolution.
                </p>

                {aiResolution && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-10 p-6 rounded-3xl bg-primary/5 border border-primary/10 max-w-lg mx-auto"
                  >
                    <p className="text-xs font-black text-primary uppercase tracking-widest mb-3 flex items-center justify-center gap-2">
                       <Sparkles className="w-3 h-3" />
                       AwaazAI Instant Recommendation
                    </p>
                    <p className="text-gray-200 font-medium italic">"{aiResolution}"</p>
                  </motion.div>
                )}

                <button 
                  onClick={() => window.location.href = "/track-complaint"}
                  className="bg-primary text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:scale-105 transition-all"
                >
                  Track My Complaint
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
            ) : (
              <motion.form 
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={(e) => { e.preventDefault(); if(step < 2) nextStep(); else handleSubmit(e); }}
                className="space-y-6"
              >
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-500 text-sm font-bold flex gap-3 items-center mb-6"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </motion.div>
                )}

                {step === 1 && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Full Name</label>
                        <input
                          type="text"
                          name="name"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Your identity..."
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="For live tracking..."
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest">City</label>
                        <input
                          type="text"
                          name="city"
                          required
                          value={formData.city}
                          onChange={handleChange}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest">System Date</label>
                        <input
                          type="date"
                          name="date"
                          required
                          readOnly
                          value={formData.date}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none font-medium text-gray-400 cursor-not-allowed"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                      <div className="space-y-2">
                         <label className="text-xs font-black text-gray-500 uppercase tracking-widest">GPS Location (Auto-fetch)</label>
                         <div className="flex gap-2">
                            <input
                              type="text"
                              readOnly
                              value={`${formData.location.latitude.toFixed(4)}, ${formData.location.longitude.toFixed(4)}`}
                              className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none font-medium text-gray-400"
                            />
                            <button 
                              type="button" 
                              onClick={handleLocationFetch}
                              className="bg-primary/20 text-primary p-4 rounded-2xl hover:bg-primary/30 transition-colors"
                            >
                              <MapPin className="w-6 h-6" />
                            </button>
                         </div>
                      </div>
                      <div className="p-4 glass rounded-2xl border border-white/5 text-[10px] font-bold text-gray-500 italic">
                        Click the pin icon to capture your precise geo-coordinates for the map view.
                      </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Select Location on Map</label>
                       <div className="h-[300px] w-full rounded-[2rem] overflow-hidden border border-white/5 relative">
                         <MapView 
                          center={formData.location} 
                          onChange={(lat: number, lng: number) => setFormData(prev => ({ ...prev, location: { latitude: lat, longitude: lng } }))} 
                         />
                       </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Grievance Description</label>
                      <textarea
                        name="description"
                        rows={5}
                        required
                        value={formData.description}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-3xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium resize-none"
                        placeholder="Describe the issue in detail..."
                      />
                    </div>

                    <div className="p-6 border-2 border-dashed border-white/10 rounded-[2rem] flex flex-col items-center justify-center gap-4 bg-white/2 hover:bg-white/5 transition-colors cursor-pointer relative overflow-hidden">
                      {formData.image ? (
                        <div className="relative group">
                           <img src={formData.image} alt="Evidence" className="max-h-48 rounded-xl object-cover" />
                           <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold">
                              Change Image
                           </div>
                        </div>
                      ) : (
                        <>
                          <div className="p-4 rounded-2xl bg-primary/10 text-primary">
                            <Paperclip className="w-6 h-6" />
                          </div>
                          <div className="text-center">
                            <p className="font-bold text-white">Attach Evidence</p>
                            <p className="text-xs text-gray-500 font-medium">Capture or upload photo of the issue</p>
                          </div>
                        </>
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-8 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="glass p-6 rounded-3xl border border-white/5">
                        <h4 className="text-xs font-black text-primary uppercase mb-4 tracking-widest">Requester Info</h4>
                        <p className="text-lg font-black">{formData.name}</p>
                        <p className="text-sm text-gray-500">{formData.email}</p>
                      </div>
                      <div className="glass p-6 rounded-3xl border border-white/5">
                        <h4 className="text-xs font-black text-primary uppercase mb-4 tracking-widest">Location & Status</h4>
                        <p className="text-lg font-black">{formData.city}</p>
                        <p className="text-sm text-gray-500">GPS: {formData.location.latitude.toFixed(4)}, {formData.location.longitude.toFixed(4)}</p>
                      </div>
                    </div>
                    <div className="glass p-8 rounded-3xl border border-white/5">
                      <h4 className="text-xs font-black text-primary uppercase mb-4 tracking-widest">Statement</h4>
                      <p className="text-gray-300 font-medium leading-relaxed italic">
                        "{formData.description}"
                      </p>
                    </div>
                    {formData.image && (
                       <div className="glass p-4 rounded-3xl border border-white/5 inline-block">
                          <img src={formData.image} alt="Evidence" className="max-h-32 rounded-xl" />
                       </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between items-center pt-8 border-t border-white/5">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="px-6 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/5 transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                  ) : <div />}
                  
                  <button
                    type="submit"
                    className={`px-10 py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-xl ${
                      step === 2 ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20" : "bg-primary hover:bg-primary/90 shadow-primary/20"
                    }`}
                  >
                    {step === 2 ? "Confirm & Record" : "Next Step"}
                    {step === 2 ? <CheckCircle className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}



export default FileComplaint

