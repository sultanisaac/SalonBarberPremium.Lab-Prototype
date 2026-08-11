"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, CalendarDays, Users, LogOut, Globe, Calendar as CalendarIcon, Bell, ShoppingBag, Package } from "lucide-react";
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
    { name: "Products", href: "/admin/products", icon: ShoppingBag },
    { name: "Orders", href: "/admin/orders", icon: Package },
  ];

  const handleLogout = () => {
    localStorage.removeItem("admin_auth");
    window.location.reload();
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="p-2 text-foreground hover:text-gold transition-colors z-[60]"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 w-full h-[100dvh] bg-background z-[70] p-6 pt-24 flex flex-col"
          >
            <div className="absolute top-4 right-4">
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 text-foreground hover:text-gold transition-colors"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <nav className="flex flex-1 flex-col justify-center items-center gap-8 text-2xl font-display mt-8">
              {links.map(l => {
                const isActive = pathname === l.href;
                const Icon = l.icon;
                return (
                  <Link 
                    key={l.href} 
                    href={l.href} 
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center gap-4 transition-colors",
                      isActive ? "text-gold" : "text-foreground/80 hover:text-gold"
                    )}
                  >
                    <Icon className="w-6 h-6 opacity-70" />
                    {l.name}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pb-6 flex flex-col gap-4">
              <a 
                href="https://salonbarberpremiumlab-prototype.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full px-6 py-4 bg-white/5 text-foreground font-sans font-medium text-base rounded-md hover:bg-white/10 transition-colors"
              >
                <Globe className="w-5 h-5" />
                Website
              </a>
              <button 
                onClick={handleLogout}
                className="flex items-center justify-center gap-3 w-full px-6 py-4 border border-red-500/30 text-red-400 font-sans font-medium text-base rounded-md hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
