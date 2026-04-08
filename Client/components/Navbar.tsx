"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { Search, User, Menu, X, Rocket, Sparkles, LogOut, LayoutDashboard } from "lucide-react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const userStr = localStorage.getItem("awaaz_user")
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (e) {
        console.error("Auth sync failed", e)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("awaaz_token")
    localStorage.removeItem("awaaz_user")
    setUser(null)
    router.push("/login")
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

    const guestItems = [
      { name: "About", href: "/#about-us" },
      { name: "File Complaint", href: "/file-complaint" },
      { name: "Track Status", href: "/track-complaint" }
    ]

    const citizenItems = [
      { name: "Home", href: "/" },
      { name: "File Complaint", href: "/file-complaint" },
      { name: "Track Status", href: "/track-complaint" }
    ]

    const adminItems = [
      { name: "Home", href: "/" },
      { name: "Dashboard", href: "/dashboard" }
    ]

    let navItems = guestItems
    if (user) {
       if (user.role === "admin") {
          navItems = adminItems
       } else {
          navItems = citizenItems
       }
    }

  return (
    <nav 
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? "py-2 bg-background/80 backdrop-blur-xl border-b border-white/5" : "py-4 bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-gradient-to-tr from-primary to-indigo-600 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tighter text-white">
                AWAAZ<span className="text-primary italic">AI</span>
              </span>
            </Link>
            
            <div className="hidden md:block">
              <div className="flex items-center space-x-1">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="text-gray-400 hover:text-white px-4 py-2 rounded-full text-sm font-medium transition-colors hover:bg-white/5"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
               <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
                     <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-primary text-[10px] font-black">
                        {user.username?.[0].toUpperCase()}
                     </div>
                     <span className="text-white text-xs font-bold">{user.username}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-rose-500 transition-colors"
                  >
                     <LogOut className="w-5 h-5" />
                  </button>
               </div>
            ) : (
               <>
                  <Link
                    href="/login"
                    className="text-gray-400 hover:text-white text-sm font-bold transition-colors"
                  >
                    User Login
                  </Link>
                  <Link
                    href="/signup"
                    className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20"
                  >
                    <User className="w-4 h-4" />
                    New User Signin
                  </Link>
               </>
            )}
          </div>


          <div className="md:hidden">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-400"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-background/95 backdrop-blur-2xl border-b border-white/5 absolute top-full w-full"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block px-4 py-3 text-base font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="pt-4 px-4">
                <Link
                  href="/signup"
                  className="flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-bold"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

export default Navbar
