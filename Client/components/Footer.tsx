import type React from "react"
import { Mail, Phone, Github, Twitter, Linkedin } from "lucide-react"
import Link from "next/link"

const Footer: React.FC = () => {
  return (
    <footer id="footer" className="bg-background border-t border-white/5 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <span className="text-2xl font-black tracking-tighter text-white">
                AWAAZ<span className="text-primary italic">AI</span>
              </span>
            </Link>
            <p className="text-gray-500 max-w-sm mb-6 font-medium">
              Revolutionizing grievance redressal through the power of Artificial Intelligence and modern citizen engagement.
            </p>
            <div className="flex gap-4">
              {[Twitter, Github, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="p-3 bg-white/5 rounded-xl border border-white/5 hover:text-primary transition-colors">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-6">Contact</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-gray-500 hover:text-white transition-colors cursor-pointer">
                <Mail className="h-5 w-5 text-primary" />
                <span>contact@awaaz.ai</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-6">Product</h3>
            <ul className="space-y-4">
              {[
                { name: "Dashboard", href: "/dashboard" },
                { name: "File Complaint", href: "/file-complaint" },
                { name: "Security", href: "#" },
                { name: "Admin Portal", href: "/login?mode=admin" },
                { name: "Support", href: "#" }
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-gray-500 hover:text-white transition-colors">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-gray-500 text-sm font-bold">
            &copy; 2025 AWAAZAI. ALL RIGHTS RESERVED.
          </div>
          <div className="flex gap-4 items-center">
            <span className="text-xs font-black text-gray-700 uppercase tracking-widest">Built by the Visionaries</span>
            <div className="flex -space-x-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-gray-800 flex items-center justify-center overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?u=${i+10}`} alt="team" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
