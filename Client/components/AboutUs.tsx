"use client"

import type React from "react"
import { motion } from "framer-motion"
import { Target, Users, Shield } from "lucide-react"

const AboutUs: React.FC = () => {
  return (
    <div id="about-us" className="py-24 bg-background relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
            Our <span className="text-gradient">Mission</span>
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto font-medium">
            Bridging the gap between governance and citizens through cutting-edge artificial intelligence.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <p className="text-xl text-gray-300 leading-relaxed font-medium">
              AwaazAI is an evolution of the traditional grievance systems. By integrating 
              <strong> Natural Language Processing (NLP)</strong> and <strong>Predictive Analytics</strong>, 
              we transform how complaints are handled.
            </p>
            <p className="text-gray-400 leading-relaxed">
              Our platform empowers policymakers with a robust <strong>Decision Support System (DSS)</strong> to analyze, 
              prioritize, and resolve grievances with surgical precision. We promote transparency and accountability, 
              ensuring that every citizen's voice is heard and addressed promptly.
            </p>
            <div className="flex gap-4 pt-4">
              <div className="flex flex-col items-center p-4 glass rounded-2xl border border-white/5 w-32">
                <Target className="w-8 h-8 text-primary mb-2" />
                <span className="text-xs font-bold uppercase text-gray-400">Precision</span>
              </div>
              <div className="flex flex-col items-center p-4 glass rounded-2xl border border-white/5 w-32">
                <Users className="w-8 h-8 text-indigo-400 mb-2" />
                <span className="text-xs font-bold uppercase text-gray-400">Empathy</span>
              </div>
              <div className="flex flex-col items-center p-4 glass rounded-2xl border border-white/5 w-32">
                <Shield className="w-8 h-8 text-emerald-400 mb-2" />
                <span className="text-xs font-bold uppercase text-gray-400">Security</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-square bg-gradient-to-tr from-primary/20 to-indigo-600/20 rounded-[3rem] absolute inset-0 blur-3xl -z-10" />
            <img
              src="https://images.unsplash.com/photo-1573164713988-86259f973rd?auto=format&fit=crop&q=80"
              alt="AI Team"
              className="rounded-[2.5rem] border border-white/10 shadow-2xl grayscale hover:grayscale-0 transition-all duration-700"
            />
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default AboutUs
