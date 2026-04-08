"use client"

import React from "react"
import { motion } from "framer-motion"

const partners = [
  { name: "UP Police", logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/uttar-pradesh-police-logo-FEA57F6C4A-seeklogo.com-ZFFdioC56IVDkOCwUx8u77X30ZcucR.png" },
  { name: "LDA", logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lda-logo-new1-GkbSNxP28OjbaawUvPoegW2Jv6xAic.png" },
  { name: "IGRS", logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images-3UlHuv0kOrF19Q9Li4zAGyljsFQ0xO.png" },
  { name: "Digital India", logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images.jpg-CleJXvCXDxCIndyEjzYPKZzihCFLh8.jpeg" },
  { name: "Gov of UP", logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images%20(1).jpg-rshrMyzUV4Yy6nrSP94PUedXsXOgXs.jpeg" },
]

const Carousel: React.FC = () => {
  return (
    <div className="py-20 bg-background/50 overflow-hidden border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 mb-10">
        <h2 className="text-sm font-black text-gray-600 uppercase tracking-[0.3em] text-center">
          Trusted by Governance Departments
        </h2>
      </div>
      <div className="flex overflow-hidden">
        <motion.div 
          className="flex gap-20 items-center justify-around min-w-full"
          animate={{ x: [0, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          {[...partners, ...partners].map((p, i) => (
            <div key={i} className="flex-shrink-0 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
              <img src={p.logo} alt={p.name} className="h-16 object-contain filter " />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export default Carousel
