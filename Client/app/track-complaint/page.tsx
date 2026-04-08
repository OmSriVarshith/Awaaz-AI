"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Send, CheckCircle2, Circle, Clock, ArrowRight, ShieldCheck, Mail, Hash } from "lucide-react"
import axios from "axios"
import Navbar from "../../components/Navbar"
import { API_BASE_URL } from "@/lib/api"
import dynamic from "next/dynamic"
import { X as CloseIcon, MapPin } from "lucide-react"

const MapView = dynamic(() => import("../../components/MapView"), { 
  ssr: false,
  loading: () => <div className="h-[400px] w-full bg-white/5 animate-pulse rounded-[2.5rem] flex items-center justify-center text-gray-500 font-black">Booting Map Engine...</div>
})

const TrackComplaint = () => {
  const [email, setEmail] = useState("")
  const [complaints, setComplaints] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState("")
  const [selectedLocation, setSelectedLocation] = useState<any>(null)
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  const fetchComplaints = async (targetEmail: string) => {
    setLoading(true)
    setError("")
    try {
      const response = await axios.get(`${API_BASE_URL}/complaints/email/${targetEmail}`)
      setComplaints(response.data)
      setSearched(true)
    } catch (err: any) {
      setError("Failed to fetch records. Please check the email.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const userStr = localStorage.getItem("awaaz_user")
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        if (user.email) {
          setEmail(user.email)
          fetchComplaints(user.email)
        } else {
          setSearched(true)
        }
      } catch (e) {
        console.error("Failed to parse user", e)
        setSearched(true)
      }
    } else {
      setSearched(true)
    }
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Resolved": return "text-emerald-500 bg-emerald-500/10"
      case "Rejected": return "text-rose-500 bg-rose-500/10"
      case "In Progress": return "text-amber-500 bg-amber-500/10"
      default: return "text-blue-500 bg-blue-500/10"
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tighter">
            Your <span className="text-primary">Grievances</span>
          </h1>
          <p className="text-gray-500 font-medium font-sans">Review your filed complaints and their live status.</p>
        </div>

        <div className="max-w-xl mx-auto mb-16">
          <div className="flex flex-col sm:flex-row gap-4">
             <div className="relative flex-1 group">
                 <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 transition-colors group-focus-within:text-primary" />
                 <input 
                   type="email"
                   placeholder="Enter your registered email..."
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && email && fetchComplaints(email)}
                   className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-bold text-sm text-white"
                 />
             </div>
             <button 
               onClick={() => fetchComplaints(email)}
               disabled={!email || loading}
               className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 shadow-lg shadow-primary/20"
             >
               <Search className="w-5 h-5" />
               Track
             </button>
          </div>
        </div>

        {loading && <div className="text-center mb-10 text-primary font-black animate-pulse">Synchronizing Cases...</div>}
        {error && <p className="mb-10 text-center text-rose-500 font-bold text-sm tracking-tight">{error}</p>}

        <AnimatePresence mode="wait">
          {!hasMounted ? (
             <motion.div key="loading" className="h-40" />
          ) : searched && complaints.length === 0 ? (
            <motion.div 
              key="no-records"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-20 border-2 border-dashed border-white/5 rounded-[3rem]"
            >
              <Hash className="w-16 h-16 text-gray-800 mx-auto mb-6" />
              <h3 className="text-2xl font-black text-gray-600">No Records Found</h3>
              <p className="text-gray-500 font-medium">We couldn't find any complaints linked to this email address.</p>
            </motion.div>
          ) : searched && complaints.length > 0 ? (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="overflow-x-auto glass rounded-[2.5rem] border border-white/5">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5">
                      <th className="p-6 text-xs font-black uppercase tracking-[0.2em] text-gray-500">Ticket ID</th>
                      <th className="p-6 text-xs font-black uppercase tracking-[0.2em] text-gray-500">Case Summary</th>
                      <th className="p-6 text-xs font-black uppercase tracking-[0.2em] text-gray-500">Severity</th>
                      <th className="p-6 text-xs font-black uppercase tracking-[0.2em] text-gray-500">SLA Deadline</th>
                      <th className="p-6 text-xs font-black uppercase tracking-[0.2em] text-gray-500 text-center">Status</th>
                      <th className="p-6 text-xs font-black uppercase tracking-[0.2em] text-gray-500 text-right">Route</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((c, idx) => (
                      <tr key={idx} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors group">
                        <td className="p-6">
                           <span className="font-black text-primary bg-primary/10 px-3 py-1 rounded-lg text-sm">{c.ticketId || `AW-${idx+1023}`}</span>
                        </td>
                        <td className="p-6 max-w-xs">
                           <p className="font-bold text-white mb-1 line-clamp-1">{c.city}</p>
                           <p className="text-xs text-gray-500 line-clamp-1">{c.description}</p>
                        </td>
                        <td className="p-6">
                           <span className={`text-[10px] font-black uppercase tracking-widest ${c.severity === 'Critical' ? 'text-rose-500' : c.severity === 'High' ? 'text-amber-500' : 'text-blue-400'}`}>
                             {c.severity || 'MEDIUM'}
                           </span>
                        </td>
                        <td className="p-6 text-sm font-bold text-gray-400">
                           {c.sla ? new Date(c.sla).toLocaleDateString() : 'TBD'}
                        </td>
                        <td className="p-6">
                          <div className={`p-3 rounded-2xl flex items-center justify-center gap-2 font-black text-xs ${getStatusColor(c.status)}`}>
                             {c.status === 'Resolved' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                             {c.status?.toUpperCase() || 'PENDING'}
                          </div>
                        </td>
                        <td className="p-6 text-right">
                           <button 
                              onClick={() => {
                                const lat = c.location?.latitude || c.latitude;
                                const lng = c.location?.longitude || c.longitude;
                                if (lat && lng) {
                                  setSelectedLocation({ latitude: lat, longitude: lng, ticketId: c.ticketId, city: c.city, severity: c.severity, description: c.description });
                                } else {
                                  alert('No location data available for this complaint.');
                                }
                              }}
                              className="p-3 rounded-xl bg-white/5 hover:bg-primary hover:text-white transition-all text-gray-400"
                            >
                               <MapPin className="w-4 h-4" />
                            </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {complaints.filter(c => c.status === 'Resolved' || c.status === 'Rejected').map((c, idx) => (
                <div key={idx} className="glass p-8 rounded-[2.5rem] border border-emerald-500/20 bg-emerald-500/[0.02]">
                   <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                         <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      </div>
                      <div>
                         <h4 className="font-black text-white">Resolution Feedback</h4>
                         <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Case: {c.ticketId}</p>
                      </div>
                   </div>
                   <div className="p-6 bg-black/20 rounded-2xl border border-white/5 italic text-gray-300 font-medium">
                      "{c.feedback || "Authorities have addressed your grievance. Please check with your local department for final confirmation."}"
                   </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div key="initial" />
          )}
        </AnimatePresence>

        {/* Global Map Modal */}
        <AnimatePresence>
           {selectedLocation && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.9 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0, scale: 0.9 }}
                   className="relative w-full max-w-4xl bg-zinc-900 rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl"
                 >
                    <div className="p-8 border-b border-white/5 flex items-center justify-between">
                       <div>
                          <h3 className="text-2xl font-black tracking-tighter">Spatial <span className="text-primary italic">Context</span></h3>
                          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Case: {selectedLocation.ticketId}</p>
                       </div>
                       <button 
                         onClick={() => setSelectedLocation(null)}
                         className="p-3 rounded-2xl bg-white/5 hover:bg-rose-500 transition-colors"
                       >
                          <CloseIcon className="w-5 h-5 text-white" />
                       </button>
                    </div>
                     <div className="p-6">
                        <div className="h-[400px]">
                           <MapView 
                             markers={[{
                               latitude: selectedLocation.latitude,
                               longitude: selectedLocation.longitude,
                               title: selectedLocation.ticketId,
                               city: selectedLocation.city,
                               severity: selectedLocation.severity,
                               description: selectedLocation.description
                             }]}
                           />
                        </div>
                     </div>
                 </motion.div>
              </div>
           )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default TrackComplaint
