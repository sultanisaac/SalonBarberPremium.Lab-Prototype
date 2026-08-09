"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, CalendarDays, Users, LogOut, Globe, Calendar as CalendarIcon, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function MobileAdminMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { name: "Appointments", href: "/admin/appointments", icon: CalendarDays },
    { name: "Calendar", href: "/admin/calendar", icon: CalendarIcon },
    { name: "Notifications", href: "/admin/notifications", icon: Bell },
    { name: "Clients", href: "/admin/clients", icon: Users },
  ];

  const handleLogout = () => {
    localStorage.removeItem("admin_auth");
    window.location.reload();
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="p-2 text-foreground hover:text-gold transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-64 bg-[#0a0a0a] border-l border-white/10 z-[101] flex flex-col"
            >
              <div className="p-4 border-b border-white/10 flex justify-between items-center">
                <span className="font-display font-bold text-gold">Menu</span>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-muted hover:text-white rounded-full transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <nav className="p-4 flex flex-col gap-2 flex-grow overflow-y-auto">
                {links.map(l => {
                  const isActive = pathname === l.href;
                  const Icon = l.icon;
                  return (
                    <Link 
                      key={l.href} 
                      href={l.href} 
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium",
                        isActive ? "bg-gold/10 text-gold" : "text-muted hover:text-foreground hover:bg-white/5"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      {l.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-white/10 flex flex-col gap-2">
                <a 
                  href="https://salonbarberpremiumlab-prototype.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 w-full text-left text-muted hover:text-foreground transition-colors font-medium rounded-lg hover:bg-white/5"
                >
                  <Globe className="w-5 h-5" />
                  Website
                </a>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 w-full text-left text-muted hover:text-red-400 transition-colors font-medium rounded-lg hover:bg-white/5"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
