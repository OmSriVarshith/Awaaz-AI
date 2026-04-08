"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Navbar from "../components/Navbar"
import LandingSection from "../components/LandingSection"
import AboutUs from "../components/AboutUs"
import Carousel from "../components/Carousel"
import UserFeedback from "../components/UserFeedback"
import Footer from "../components/Footer"
import { motion, useScroll, useSpring } from "framer-motion"

export default function Home() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const userStr = localStorage.getItem("awaaz_user")
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        if (user.role === "admin") {
          router.push("/dashboard")
          return
        }
      } catch (e) {
        console.error("Auth check failed", e)
      }
    }
    setIsChecking(false)
  }, [router])

  if (isChecking) {
    return (
      <div className="min-h-screen bg-[#020202] flex items-center justify-center">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center animate-pulse text-primary">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-white">
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-[100] origin-left"
        style={{ scaleX }}
      />

      <Navbar />
      
      <main>
        <LandingSection />
        
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent -z-10" />
          <Carousel />
        </div>

        <AboutUs />
        
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-indigo-600/5 to-transparent -z-10" />
          <UserFeedback />
        </div>
      </main>

      <Footer />
    </div>
  )
}
