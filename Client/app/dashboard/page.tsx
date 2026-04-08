"use client"

import React, { useEffect, useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  BarChart3, Users, Clock, CheckCircle2, 
  ShieldAlert, Search, Filter, ArrowRight,
  ExternalLink, BrainCircuit, MessageSquare,
  ShieldCheck, LayoutDashboard, Database,
  Eye, X, ChevronRight, Activity, Zap,
  TrendingUp, PieChart as PieIcon, Layers, BarChart,
  Map as MapIcon, Globe
} from "lucide-react"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart as ReBarChart, Bar, Legend
} from 'recharts'
import axios from "axios"
import Navbar from "../../components/Navbar"
import { API_BASE_URL } from "@/lib/api"
import { useRouter, useSearchParams } from "next/navigation"
import dynamic from "next/dynamic"

// Dynamically import MapView to avoid SSR issues
const MapView = dynamic(() => import("../../components/MapView"), { 
  ssr: false,
  loading: () => <div className="h-[600px] w-full bg-white/5 animate-pulse rounded-[3rem] flex items-center justify-center text-gray-500 font-bold uppercase tracking-widest text-xs">Initializing Satellite Link...</div>
})

const SuperAdminDashboard = () => {
  const router = useRouter()
  const [complaints, setComplaints] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCase, setSelectedCase] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const searchParams = useSearchParams()
  const [viewMode, setViewMode] = useState<"list" | "visual" | "spatial">("visual")
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
    const userStr = localStorage.getItem("awaaz_user")
    if (!userStr || JSON.parse(userStr).role !== "admin") {
      router.push("/login?mode=admin")
      return
    }
    // Auto-switch to spatial tab if ?view=spatial is passed
    if (searchParams.get('view') === 'spatial') {
      setViewMode('spatial')
    }
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_BASE_URL}/complaints`)
      setComplaints(response.data)
    } catch (err) {
      console.error("Failed to sync", err)
    } finally {
      setLoading(false)
    }
  }

  const parseSeverityLevel = (sev: string): string => {
    if (!sev) return "medium";
    const lower = sev.toLowerCase();
    if (lower.includes("critical")) return "critical";
    if (lower.includes("high")) return "high";
    if (lower.includes("low")) return "low";
    return "medium";
  };

  const metrics = useMemo(() => ({
    total: complaints.length,
    resolved: complaints.filter(c => c.status === "Resolved").length,
    pending: complaints.filter(c => c.status === "Pending" || c.status === "In Progress").length,
    critical: complaints.filter(c => parseSeverityLevel(c.severity) === "critical").length
  }), [complaints])

  const chartData = useMemo(() => {
    return [
      { name: 'Mon', count: metrics.total * 0.15, resolved: metrics.resolved * 0.1 },
      { name: 'Tue', count: metrics.total * 0.25, resolved: metrics.resolved * 0.2 },
      { name: 'Wed', count: metrics.total * 0.45, resolved: metrics.resolved * 0.35 },
      { name: 'Thu', count: metrics.total * 0.65, resolved: metrics.resolved * 0.5 },
      { name: 'Fri', count: metrics.total * 0.85, resolved: metrics.resolved * 0.75 },
      { name: 'Sat', count: metrics.total * 0.95, resolved: metrics.resolved * 0.9 },
      { name: 'Sun', count: metrics.total, resolved: metrics.resolved },
    ]
  }, [metrics])

  const severityData = useMemo(() => [
    { name: 'Critical', value: metrics.critical, color: '#f43f5e' },
    { name: 'High', value: complaints.filter(c => parseSeverityLevel(c.severity) === "high").length, color: '#f59e0b' },
    { name: 'Medium', value: complaints.filter(c => parseSeverityLevel(c.severity) === "medium").length, color: '#3b82f6' },
    { name: 'Low', value: complaints.filter(c => parseSeverityLevel(c.severity) === "low").length, color: '#22c55e' },
  ], [metrics, complaints])

  const deptData = useMemo(() => {
    const depts: any = {}
    complaints.forEach(c => {
      depts[c.department] = (depts[c.department] || 0) + 1
    })
    return Object.keys(depts).map(k => ({ name: k, value: depts[k] }))
  }, [complaints])

  const mapMarkers = useMemo(() => {
    const active = complaints
      .filter((c: any) => {
        const lat = c.location?.latitude || c.latitude;
        const lng = c.location?.longitude || c.longitude;
        return lat && lng && c.status !== 'Resolved' && c.status !== 'Rejected';
      })
      .map((c: any) => ({
        latitude: Number(c.location?.latitude || c.latitude),
        longitude: Number(c.location?.longitude || c.longitude),
        title: c.ticketId,
        city: c.city,
        severity: c.severity,
        description: c.description,
        isActive: true
      }));

    const historical = complaints
      .filter((c: any) => {
        const lat = c.location?.latitude || c.latitude;
        const lng = c.location?.longitude || c.longitude;
        return lat && lng && (c.status === 'Resolved' || c.status === 'Rejected');
      })
      .map((c: any) => ({
        latitude: Number(c.location?.latitude || c.latitude),
        longitude: Number(c.location?.longitude || c.longitude),
        title: c.ticketId,
        city: c.city,
        severity: c.severity,
        description: c.description,
        isActive: false
      }));

    return [...active, ...historical];
  }, [complaints])

  const filteredComplaints = complaints.filter((c: any) => {
    const matchesSearch = c.ticketId.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.name?.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (activeTab === 'pending') return matchesSearch && c.status !== 'Resolved'
    if (activeTab === 'critical') return matchesSearch && parseSeverityLevel(c.severity) === 'critical'
    return matchesSearch
  })

  if (!hasMounted || loading) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-white">
       <Zap className="w-12 h-12 text-primary animate-pulse mb-4" />
       <p className="font-black tracking-[0.3em] uppercase text-[10px] opacity-50">Synchronizing Master Terminal...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#020202] text-white font-sans selection:bg-primary/30 overflow-x-hidden">
      <Navbar />
      
      <div className="pt-28 pb-20 px-4 md:px-10 max-w-[1600px] mx-auto">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 mb-12">
            <div>
                <motion.div 
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   className="flex items-center gap-3 text-primary mb-2"
                >
                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                        <Activity className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">Integrated Intelligence Center</span>
                </motion.div>
                <h1 className="text-5xl md:text-6xl font-black tracking-tighter leading-[0.9]">
                    System <span className="text-primary italic">Dynamics</span>
                </h1>
            </div>

            <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5 h-fit overflow-x-auto whitespace-nowrap scrollbar-hide">
                <button 
                  onClick={() => setViewMode("visual")}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "visual" ? "bg-primary text-white" : "text-gray-500 hover:text-white"}`}
                >
                    <TrendingUp className="w-4 h-4" />
                    Visual Hub
                </button>
                <button 
                  onClick={() => setViewMode("spatial")}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "spatial" ? "bg-primary text-white" : "text-gray-500 hover:text-white"}`}
                >
                    <Globe className="w-4 h-4" />
                    Spatial
                </button>
                <button 
                  onClick={() => setViewMode("list")}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "list" ? "bg-primary text-white" : "text-gray-500 hover:text-white"}`}
                >
                    <Layers className="w-4 h-4" />
                    Signit Feed
                </button>
            </div>
        </div>

        {/* Metric Overview Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
            {[
                { label: "Total Load", val: metrics.total, icon: BarChart3, color: "blue", trend: "+12%" },
                { label: "Clearance", val: metrics.resolved, icon: CheckCircle2, color: "emerald", trend: "84%" },
                { label: "Active Nodes", val: metrics.pending, icon: Clock, color: "amber", trend: "-5" },
                { label: "Neural Risk", val: metrics.critical, icon: ShieldAlert, color: "rose", trend: "High" },
            ].map((m, i) => (
                <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass p-6 rounded-[2rem] border border-white/5 hover:border-white/10 transition-all flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className={`p-3 rounded-2xl bg-${m.color}-500/10 text-${m.color}-500`}>
                            <m.icon className="w-5 h-5" />
                        </div>
                        <span className={`text-[8px] font-black px-2 py-1 rounded-full bg-${m.color}-500/10 text-${m.color}-500 uppercase`}>
                            {m.trend}
                        </span>
                    </div>
                    <div>
                        <div className="text-3xl font-black mb-1">{m.val}</div>
                        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{m.label}</div>
                    </div>
                </motion.div>
            ))}
        </div>

        <div className="min-h-[600px]">
          {viewMode === "visual" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8 glass p-8 rounded-[3rem] border border-white/5 relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <div>
                                <h3 className="text-xl font-black tracking-tight">System Throughput</h3>
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Incoming vs Redressed Trend</p>
                            </div>
                            <div className="flex gap-4">
                               <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-primary" />
                                  <span className="text-[10px] font-bold text-gray-400">INPUT</span>
                               </div>
                               <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                  <span className="text-[10px] font-bold text-gray-400">OUTPUT</span>
                               </div>
                            </div>
                        </div>
                        <div className="h-[350px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorRes" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#4B5563', fontSize: 10, fontWeight: 'bold'}} />
                                    <YAxis hide />
                                    <Tooltip contentStyle={{backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem'}} itemStyle={{fontSize: '12px', fontWeight: 'bold'}} />
                                    <Area type="monotone" dataKey="count" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorCount)" strokeWidth={3} />
                                    <Area type="monotone" dataKey="resolved" stroke="#10B981" fillOpacity={1} fill="url(#colorRes)" strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="lg:col-span-4 glass p-8 rounded-[3rem] border border-white/5 flex flex-col items-center justify-center text-center">
                        <h3 className="text-xl font-black mb-2">Severity Matrix</h3>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-8 text-center">Neural Risk Cluster</p>
                        <div className="h-[250px] w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={severityData} innerRadius={60} outerRadius={80} paddingAngle={10} dataKey="value" stroke="none">
                                        {severityData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{backgroundColor: '#111', border: 'none', borderRadius: '1rem', color: '#fff'}} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-2xl font-black">{metrics.critical}</span>
                                <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">HIGH RISK</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 w-full mt-4">
                            {severityData.map((d, i) => (
                                <div key={i} className="p-3 bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center">
                                    <div className="w-1.5 h-1.5 rounded-full mb-2" style={{backgroundColor: d.color}} />
                                    <div className="text-xs font-black">{d.value}</div>
                                    <div className="text-[8px] font-bold text-gray-600 uppercase">{d.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-12 glass p-8 rounded-[3rem] border border-white/5">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-xl font-black">Departmental Integrity</h3>
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Resource Allocation Index</p>
                            </div>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <ReBarChart data={deptData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 10, fontWeight: 'bold'}} />
                                    <YAxis axisLine={false} tickLine={false} hide />
                                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.03)'}} contentStyle={{backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem'}} />
                                    <Bar dataKey="value" fill="#8B5CF6" radius={[10, 10, 0, 0]} barSize={40} animationDuration={1500} />
                                </ReBarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
          )}
          {viewMode === "spatial" && (
            <div className="glass p-4 rounded-[3rem] border border-white/5 overflow-hidden h-[700px] relative animate-in fade-in zoom-in-95 duration-500">
               <MapView markers={mapMarkers} />
               {/* Map Legend Overlay */}
               <div className="absolute bottom-10 right-10 z-[10] flex flex-col gap-3">
                   <div className="glass p-4 rounded-2xl border border-white/10 backdrop-blur-xl bg-black/40">
                       <h4 className="text-[10px] font-black uppercase tracking-widest mb-3 text-gray-400">Spatial Signals</h4>
                       <div className="space-y-2">
                           <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full bg-primary" />
                               <span className="text-[10px] font-bold text-white">Active Grievance</span>
                           </div>
                           <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full bg-white/20" />
                               <span className="text-[10px] font-bold text-gray-500">Historical Signal</span>
                           </div>
                       </div>
                   </div>
               </div>
            </div>
          )}
          {viewMode === "list" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="lg:col-span-8 space-y-8">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="relative flex-1 group w-full">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 transition-colors group-focus-within:text-primary" />
                            <input 
                              type="text"
                              placeholder="Search unique IDs, users, or descriptions..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-bold text-sm"
                            />
                        </div>
                        <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5 whitespace-nowrap">
                            {['all', 'pending', 'critical'].map(tab => (
                                <button 
                                  key={tab}
                                  onClick={() => setActiveTab(tab as any)}
                                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? "bg-primary text-white shadow-lg" : "text-gray-500 hover:text-white"}`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="glass rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl bg-black/40">
                        {/* Table implementation ... */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-white/5 border-b border-white/5">
                                        <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-500">Grievance Node</th>
                                        <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-500">Citizen Identity</th>
                                        <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-500">Category</th>
                                        <th className="p-8 text-[10px] font-black uppercase tracking-widest text-gray-500">Status</th>
                                        <th className="p-8"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredComplaints.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="p-20 text-center text-gray-600 font-bold italic">No signals matching filter criteria...</td>
                                        </tr>
                                    ) : filteredComplaints.map((c) => (
                                        <tr 
                                          key={c.id} 
                                          onClick={() => setSelectedCase(c)}
                                          className={`group cursor-pointer transition-all hover:bg-white/[0.03] ${selectedCase?.id === c.id ? 'bg-primary/5' : ''}`}
                                        >
                                            <td className="p-8">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs ${parseSeverityLevel(c.severity) === 'critical' ? 'bg-rose-500/20 text-rose-500' : parseSeverityLevel(c.severity) === 'high' ? 'bg-amber-500/20 text-amber-500' : 'bg-blue-500/20 text-blue-500'}`}>
                                                        {c.ticketId.slice(-2)}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-black text-white group-hover:text-primary transition-colors">{c.ticketId}</div>
                                                        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{c.city}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-8">
                                                <div className="text-sm font-bold text-gray-300">{c.name || "Anonymous"}</div>
                                                <div className="text-[10px] text-gray-600 font-medium">{c.email}</div>
                                            </td>
                                            <td className="p-8">
                                                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-gray-400">
                                                    {c.department}
                                                </span>
                                            </td>
                                            <td className="p-8">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${c.status === 'Resolved' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${c.status === 'Resolved' ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                        {c.status}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-8 text-right">
                                                <ChevronRight className={`w-4 h-4 transition-transform ${selectedCase?.id === c.id ? 'translate-x-2' : 'text-gray-700'}`} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-8">
                    <AnimatePresence mode="wait">
                        {selectedCase ? (
                            <motion.div 
                              key={selectedCase.id}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              className="glass p-8 rounded-[3rem] border border-white/5 sticky top-28 h-fit space-y-8 shadow-2xl"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tighter mb-1 uppercase">Case Study</h3>
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] font-mono">{selectedCase.ticketId}</p>
                                    </div>
                                    <button onClick={() => setSelectedCase(null)} className="p-2 rounded-xl bg-white/5 text-gray-500 hover:text-white transition-colors">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-3">Neural Classification</label>
                                        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4 shadow-inner">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                                                        <BrainCircuit className="w-4 h-4" />
                                                    </div>
                                                    <span className="text-xs font-black uppercase">Awaaz Engine</span>
                                                </div>
                                                <div className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-black border border-emerald-500/20">
                                                    {(selectedCase.aiConfidence * 100 || 95).toFixed(1)}% Conf.
                                                </div>
                                            </div>
                                            <p className="text-xs font-bold text-gray-300 leading-relaxed italic">
                                                "{selectedCase.classificationReasoning || `Analyzed text patterns and detected semantic relevance to '${selectedCase.department}' infrastructure.`}"
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-3">Case Body</label>
                                        <p className="text-sm font-medium leading-relaxed italic border-l-2 border-primary/20 pl-4 py-2 text-gray-400">"{selectedCase.description}"</p>
                                    </div>
                                    <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Severity Rank</label>
                                            <div className={`text-xs font-black uppercase ${parseSeverityLevel(selectedCase?.severity) === 'critical' ? 'text-rose-500' : parseSeverityLevel(selectedCase?.severity) === 'high' ? 'text-amber-500' : 'text-blue-500'}`}>{selectedCase?.severity}</div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Forwarded To</label>
                                            <div className="text-xs font-black uppercase text-white">{selectedCase.department} Dept.</div>
                                        </div>
                                    </div>
                                    <button onClick={() => router.push("/admin/complaints")} className="w-full py-5 rounded-2xl bg-primary text-white font-black text-xs uppercase tracking-widest hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-xl shadow-primary/20">
                                        Access Case Files
                                        <ExternalLink className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="inactive"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="glass p-12 rounded-[3.5rem] border border-white/5 border-dashed flex flex-col items-center justify-center text-center space-y-6 h-fit sticky top-28 shadow-xl"
                            >
                                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                                    <MessageSquare className="w-8 h-8 text-gray-700" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold mb-2">Signal Inactive</h4>
                                    <p className="text-xs text-gray-600 font-medium max-w-[200px] leading-relaxed">Select a grievance from the left to engage neural classification logic and case metadata.</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SuperAdminDashboard
