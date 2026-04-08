"use client"

import React, { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Search, Filter, CheckCircle2, Clock, MapPin, 
  ExternalLink, X, ShieldAlert, Image as ImageIcon, 
  ChevronRight, ArrowLeft 
} from "lucide-react"
import axios from "axios"
import Navbar from "../../../components/Navbar"
import { API_BASE_URL } from "@/lib/api"
import { useRouter } from "next/navigation"

import dynamic from "next/dynamic"

// ─── SLA Countdown Cell (standalone so hooks work per-row) ───
const parseSeverityLevel = (sev: string): string => {
  if (!sev) return "medium";
  const lower = sev.toLowerCase();
  if (lower.includes("critical")) return "critical";
  if (lower.includes("high")) return "high";
  if (lower.includes("low")) return "low";
  return "medium";
};

const getSlaHours = (sev: string) => {
  switch(parseSeverityLevel(sev)) {
    case "critical": return 6;
    case "high": return 24;
    case "medium": return 48;
    case "low": return 168;
    default: return 48;
  }
}

function SlaCountdownCell({ dateStr, severity, status }: { dateStr: string; severity: string; status: string }) {
  const getDeadline = useCallback(() => {
    if (!dateStr) return null;
    return new Date(new Date(dateStr).getTime() + getSlaHours(severity) * 3600000);
  }, [dateStr, severity]);

  const calc = useCallback(() => {
    const deadline = getDeadline();
    if (!deadline) return { text: 'TBD', isOverdue: false, label: '' };
    const isResolved = status === 'Resolved' || status === 'Rejected';
    if (isResolved) {
      return {
        text: deadline.toLocaleDateString() + ' ' + deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isOverdue: false,
        label: `${getSlaHours(severity)}hr limit`
      };
    }
    const diffMs = deadline.getTime() - Date.now();
    const abs = Math.abs(diffMs);
    const dd = Math.floor(abs / 86400000);
    const hh = Math.floor((abs % 86400000) / 3600000);
    const mm = Math.floor((abs % 3600000) / 60000);
    const ss = Math.floor((abs % 60000) / 1000);
    const parts: string[] = [];
    if (dd > 0) parts.push(`${dd}d`);
    parts.push(`${String(hh).padStart(2,'0')}h ${String(mm).padStart(2,'0')}m ${String(ss).padStart(2,'0')}s`);
    const timeStr = parts.join(' ');
    if (diffMs < 0) {
      return { text: `Overdue ${timeStr}`, isOverdue: true, label: 'ESCALATED' };
    }
    return { text: timeStr, isOverdue: false, label: `${getSlaHours(severity)}hr limit` };
  }, [getDeadline, severity, status]);

  const [display, setDisplay] = useState(calc);

  useEffect(() => {
    setDisplay(calc());
    const isResolved = status === 'Resolved' || status === 'Rejected';
    if (isResolved) return;
    const t = setInterval(() => setDisplay(calc()), 1000);
    return () => clearInterval(t);
  }, [calc, status]);

  return (
    <div className="flex flex-col">
      <span className={`font-bold text-xs font-mono ${
        display.isOverdue ? 'text-rose-400' : 'text-white'
      }`}>{display.text}</span>
      <span className={`text-[10px] font-black uppercase tracking-widest mt-0.5 ${
        display.label === 'ESCALATED' ? 'text-rose-500 animate-pulse' : 'text-amber-500'
      }`}>{display.label}</span>
    </div>
  );
}

// Dynamically import MapView to avoid SSR issues
const MapView = dynamic(() => import("../../../components/MapView"), { 
  ssr: false,
  loading: () => <div className="h-full w-full bg-white/5 animate-pulse rounded-2xl flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-gray-500">Initializing Tracking Nodes...</div>
})

const AdminComplaints = () => {
  const router = useRouter()
  const [complaints, setComplaints] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null)
  const [statusValue, setStatusValue] = useState("")
  const [feedbackValue, setFeedbackValue] = useState("")
  const [updateLoading, setUpdateLoading] = useState(false)

  useEffect(() => {
    const userStr = localStorage.getItem("awaaz_user")
    if (!userStr || JSON.parse(userStr).role !== "admin") {
      router.push("/login?mode=admin")
      return
    }
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_BASE_URL}/complaints`)
      setComplaints(response.data)
    } catch (err) {
      console.error("Failed to fetch complaints", err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedComplaint) return
    setUpdateLoading(true)
    try {
      await axios.put(`${API_BASE_URL}/complaints/${selectedComplaint.id}/status`, {
        status: statusValue,
        feedback: feedbackValue
      })
      fetchComplaints()
      setSelectedComplaint(null)
    } catch (err) {
      console.error("Update failed", err)
    } finally {
      setUpdateLoading(false)
    }
  }

  const getSeverityColor = (sev: string) => {
    switch (parseSeverityLevel(sev)) {
      case "critical": return "text-rose-500 bg-rose-500/10 border-rose-500/20"
      case "high": return "text-amber-500 bg-amber-500/10 border-amber-500/20"
      case "low": return "text-green-500 bg-green-500/10 border-green-500/20"
      default: return "text-blue-500 bg-blue-500/10 border-blue-500/20"
    }
  }

  const getSeverityDisplay = (sev: string) => {
    switch(parseSeverityLevel(sev)) {
      case "critical": return "5 - CRITICAL";
      case "high": return "4 - HIGH";
      case "low": return "1 - LOW";
      default: return "3 - MEDIUM";
    }
  }

  const getSlaInfo = (dateStr: string, severity: string) => {
     if (!dateStr) return { label: "TBD", date: "TBD" };
     const hours = getSlaHours(severity);
     const raised = new Date(dateStr);
     const deadline = new Date(raised.getTime() + hours * 60 * 60 * 1000);
     return { 
        label: `${hours}hr`, 
        date: deadline.toLocaleDateString() + ' ' + deadline.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
     };
  }

  // Live countdown hook
  const useSlaCountdown = (dateStr: string, severity: string, status: string) => {
    const getSlaHours = (sev: string) => {
      switch(sev?.toLowerCase()) {
        case "critical": return 6;
        case "high": return 24;
        case "medium": return 48;
        case "low": return 168;
        default: return 48;
      }
    }

    const getDeadline = useCallback(() => {
      if (!dateStr) return null;
      const raised = new Date(dateStr);
      const hours = getSlaHours(severity);
      return new Date(raised.getTime() + hours * 60 * 60 * 1000);
    }, [dateStr, severity]);

    const [display, setDisplay] = useState<{ text: string; isOverdue: boolean; label: string }>({
      text: '...',
      isOverdue: false,
      label: `${getSlaHours(severity)}hr`
    });

    useEffect(() => {
      const update = () => {
        const deadline = getDeadline();
        if (!deadline) { setDisplay({ text: 'TBD', isOverdue: false, label: '' }); return; }
        const now = new Date();
        const diffMs = deadline.getTime() - now.getTime();
        const isResolved = status === 'Resolved' || status === 'Rejected';
        const abs = Math.abs(diffMs);
        const dd = Math.floor(abs / (1000 * 60 * 60 * 24));
        const hh = Math.floor((abs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mm = Math.floor((abs % (1000 * 60 * 60)) / (1000 * 60));
        const ss = Math.floor((abs % (1000 * 60)) / 1000);
        const parts = [];
        if (dd > 0) parts.push(`${dd}d`);
        parts.push(`${String(hh).padStart(2,'0')}h`);
        parts.push(`${String(mm).padStart(2,'0')}m`);
        parts.push(`${String(ss).padStart(2,'0')}s`);
        const timeStr = parts.join(' ');
        if (isResolved) {
          setDisplay({ text: deadline.toLocaleDateString() + ' ' + deadline.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), isOverdue: false, label: `${getSlaHours(severity)}hr limit` });
        } else if (diffMs < 0) {
          setDisplay({ text: `Overdue ${timeStr}`, isOverdue: true, label: 'ESCALATED' });
        } else {
          setDisplay({ text: timeStr, isOverdue: false, label: `${getSlaHours(severity)}hr limit` });
        }
      };
      update();
      const t = setInterval(update, 1000);
      return () => clearInterval(t);
    }, [getDeadline, status, severity]);

    return display;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <div className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
           <div>
              <div className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-[0.3em] mb-2">
                 <ShieldAlert className="w-4 h-4" />
                 Admin Control Panel
              </div>
              <h1 className="text-4xl font-black tracking-tighter">Citizen <span className="text-primary italic">Grievances</span></h1>
           </div>
           <div className="flex gap-4">
              <button 
                onClick={() => router.push("/dashboard")}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all font-bold"
              >
                 <ArrowLeft className="w-4 h-4" />
                 Back to Analytics
              </button>
              <button 
                onClick={() => router.push("/dashboard?view=spatial")}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-white font-black hover:scale-105 transition-all shadow-lg shadow-primary/20"
              >
                 <MapPin className="w-4 h-4" />
                 Global Map View
              </button>
           </div>
        </div>

        {/* Complaints Table */}
        <div className="glass rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
           <table className="w-full text-left border-collapse">
              <thead>
                 <tr className="bg-white/5 border-b border-white/5">
                    <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Ticket</th>
                    <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">SLA Deadline</th>
                    <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Description</th>
                    <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Severity</th>
                    <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Status</th>
                    <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500 text-right">Action</th>
                 </tr>
              </thead>
              <tbody>
                 {loading ? (
                    <tr>
                       <td colSpan={6} className="p-20 text-center text-gray-500 font-bold animate-pulse">Synchronizing with AwaazAI Nodes...</td>
                    </tr>
                 ) : complaints.map((c) => (
                    <tr key={c.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                       <td className="p-6 font-black text-primary truncate">{c.ticketId}</td>
                        <td className="p-6 whitespace-nowrap">
                           <SlaCountdownCell dateStr={c.date} severity={c.severity} status={c.status} />
                        </td>
                       <td className="p-6 min-w-[250px] max-w-sm">
                          <p className="text-white font-medium line-clamp-2 italic text-sm">"{c.description}"</p>
                       </td>
                       <td className="p-6 whitespace-nowrap">
                          <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border ${getSeverityColor(c.severity)}`}>
                             {getSeverityDisplay(c.severity)}
                          </span>
                       </td>
                       <td className="p-6 uppercase whitespace-nowrap">
                         <div className={`flex items-center gap-2 text-[10px] font-black ${c.status === 'Resolved' ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {c.status === 'Resolved' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {c.status}
                         </div>
                      </td>
                       <td className="p-6 text-right">
                          <button 
                            onClick={() => {
                                setSelectedComplaint(c);
                                setStatusValue(c.status);
                                setFeedbackValue(c.feedback || "");
                            }}
                            className="p-3 rounded-xl bg-white/5 hover:bg-primary hover:text-white transition-all text-gray-500"
                          >
                             <ChevronRight className="w-4 h-4" />
                          </button>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
         {selectedComplaint && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
               <motion.div 
                 initial={{ opacity: 0, scale: 0.9, y: 20 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.9, y: 20 }}
                 className="relative w-full max-w-6xl max-h-[95vh] bg-zinc-900 rounded-[3rem] border border-white/10 shadow-2xl flex flex-col md:flex-row"
               >
                  <button 
                    onClick={() => setSelectedComplaint(null)}
                    className="absolute top-6 right-6 z-20 p-3 rounded-2xl bg-black/50 text-white hover:bg-rose-500 transition-colors"
                  >
                     <X className="w-5 h-5" />
                  </button>

                  {/* Left Column: Visuals */}
                  <div className="w-full md:w-1/2 relative h-[400px] md:h-auto">
                     <div className="absolute inset-0 bg-black/40 overflow-hidden rounded-t-[3rem] md:rounded-l-[3rem] md:rounded-tr-none">
                        <div className="w-full h-full">
                           <MapView 
                             markers={[{
                               latitude: selectedComplaint.latitude || selectedComplaint.location?.latitude,
                               longitude: selectedComplaint.longitude || selectedComplaint.location?.longitude,
                               title: selectedComplaint.ticketId,
                               city: selectedComplaint.city,
                               severity: selectedComplaint.severity
                             }]} 
                           />
                        </div>
                        {/* Map Overlay Badge */}
                        <div className="absolute top-6 left-6 flex flex-col gap-2 z-[1000]">
                            <div className="glass px-4 py-2 rounded-xl text-[10px] font-black uppercase text-white border border-white/10 flex items-center gap-2">
                                <MapPin className="w-3 h-3 text-rose-500" />
                                {selectedComplaint.city} Signal Detected
                            </div>
                        </div>
                     </div>
                  </div>

                  {/* Right Column: Details & Action */}
                  <div className="w-full md:w-1/2 p-10 flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar">
                      <div className="mb-8 p-1">
                         <div className="flex justify-between items-start mb-2">
                           <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">{selectedComplaint.ticketId}</span>
                           <span className="px-2 py-1 bg-primary/10 rounded text-primary text-[8px] font-black border border-primary/20">AI PROTECTED</span>
                         </div>
                         <h2 className="text-3xl font-black tracking-tighter">{selectedComplaint.city}</h2>
                         
                         <div className="mt-4 grid grid-cols-3 gap-2">
                            <div className="glass p-3 rounded-xl border border-white/5 flex flex-col gap-1">
                               <label className="text-[8px] font-black text-gray-500 uppercase">Domain</label>
                               <span className="text-[10px] font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis">{selectedComplaint.domain || selectedComplaint.department}</span>
                            </div>
                            <div className="glass p-3 rounded-xl border border-white/5 flex flex-col gap-1">
                               <label className="text-[8px] font-black text-gray-500 uppercase">Category</label>
                               <span className="text-[10px] font-bold text-gray-400 whitespace-nowrap overflow-hidden text-ellipsis">{selectedComplaint.category || "General"}</span>
                            </div>
                            <div className="glass p-3 rounded-xl border border-white/5 flex flex-col gap-1">
                               <label className="text-[8px] font-black text-gray-500 uppercase">Sub-Category</label>
                               <span className="text-[10px] font-bold text-primary whitespace-nowrap overflow-hidden text-ellipsis">{selectedComplaint.subCategory || "General Request"}</span>
                            </div>
                         </div>
                      </div>

                     <div className="flex-1 space-y-6 overflow-y-auto pr-4 custom-scrollbar">
                        <div>
                           <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Statement</label>
                           <p className="text-sm font-medium leading-relaxed italic text-gray-300">"{selectedComplaint.description}"</p>
                        </div>

                        <div>
                           <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Citizen Info</label>
                           <p className="text-sm font-bold text-white mb-1">{selectedComplaint.name}</p>
                           <p className="text-xs text-gray-500">{selectedComplaint.email} • {selectedComplaint.phoneNo}</p>
                        </div>

                        <div className="pt-6 border-t border-white/5 space-y-4">
                           <div className="mb-4">
                             <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Attached Evidence</label>
                             <div className="relative h-48 rounded-2xl overflow-hidden border border-white/10 group bg-black/40 flex items-center justify-center">
                                {selectedComplaint.image ? (
                                   <img 
                                     src={selectedComplaint.image} 
                                     alt="Evidence" 
                                     className="w-full h-full object-cover transition-transform group-hover:scale-[1.02]" 
                                   />
                                ) : (
                                   <div className="flex flex-col items-center justify-center text-gray-600 gap-3">
                                      <ImageIcon className="w-8 h-8 opacity-50" />
                                      <span className="text-xs font-bold uppercase tracking-widest opacity-50">No Image Provided</span>
                                   </div>
                                )}
                                <div className="absolute top-3 left-3 flex flex-col gap-2 z-[10]">
                                   <div className="glass px-3 py-1.5 rounded-lg text-[8px] font-black uppercase text-white border border-white/10 flex items-center gap-1.5">
                                       <ImageIcon className="w-2.5 h-2.5 text-primary" />
                                       {selectedComplaint.image ? "Citizen Capture" : "System Placeholder"}
                                   </div>
                                </div>
                             </div>
                           </div>

                           <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                 <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Update Status</label>
                                 <select 
                                   value={statusValue}
                                   onChange={(e) => setStatusValue(e.target.value)}
                                   className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-bold text-white outline-none focus:ring-1 focus:ring-primary"
                                 >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Resolved">Resolved</option>
                                    <option value="Rejected">Rejected</option>
                                 </select>
                              </div>
                              <div className="space-y-2 text-right">
                                 <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">SLA Deadline</label>
                                 <p className="text-xs font-bold text-gray-300 mt-3">{new Date(selectedComplaint.sla).toLocaleDateString()}</p>
                              </div>
                           </div>

                           <div className="space-y-2">
                              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Feedback / Resolution Note</label>
                              <textarea 
                                value={feedbackValue}
                                onChange={(e) => setFeedbackValue(e.target.value)}
                                placeholder="Add official comment..."
                                className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xs font-medium text-white outline-none focus:ring-1 focus:ring-primary h-24 resize-none"
                              />
                           </div>

                           <button 
                             onClick={handleUpdateStatus}
                             disabled={updateLoading}
                             className="w-full py-4 rounded-2xl bg-emerald-500 text-white font-black text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                           >
                              {updateLoading ? "Saving..." : "Commit Changes"}
                              {!updateLoading && <CheckCircle2 className="w-4 h-4" />}
                           </button>
                        </div>
                     </div>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  )
}

export default AdminComplaints
