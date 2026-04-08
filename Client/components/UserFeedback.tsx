"use client"

import React from "react"
import { motion } from "framer-motion"
import { Quote, Star } from "lucide-react"

const feedbackData = [
  {
    name: "Ajay Kumar",
    role: "Local Resident",
    text: "The AI predicted my department in seconds. Extremely efficient compared to the old portal.",
    highlight: true
  },
  {
    name: "Priya Singh",
    role: "Business Owner",
    text: "Real-time tracking and automated status updates are a game changer.",
  },
  {
    name: "Sandeep Verma",
    role: "Social Worker",
    text: "The dashboard metrics help us understand which areas need more attention. AwaazAI is truly serving the people.",
    highlight: true
  },
  {
    name: "Meera Das",
    role: "Citizen",
    text: "Simple, clean, and professional. The new UI is fantastic!",
  },
]

const UserFeedback: React.FC = () => {
  return (
    <div className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
          <div className="max-w-xl">
            <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter">
              Wall of <span className="text-gradient">Impact</span>
            </h2>
            <p className="text-gray-500 font-medium">Hear from the citizens whose lives have been simplified by AwaazAI.</p>
          </div>
          <div className="flex gap-2 mb-2">
            {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-5 h-5 text-primary fill-primary" />)}
          </div>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {feedbackData.map((feedback, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`break-inside-avoid glass p-8 rounded-[2rem] border border-white/5 relative group ${
                feedback.highlight ? 'bg-primary/5 border-primary/10' : ''
              }`}
            >
              <Quote className="w-8 h-8 text-primary/20 absolute top-6 right-6 group-hover:text-primary/40 transition-colors" />
              <p className="text-gray-300 mb-8 font-medium leading-relaxed italic text-lg">
                "{feedback.text}"
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-indigo-600 flex items-center justify-center font-black text-white">
                  {feedback.name[0]}
                </div>
                <div>
                  <h4 className="font-black text-white tracking-tight">{feedback.name}</h4>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{feedback.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default UserFeedback
