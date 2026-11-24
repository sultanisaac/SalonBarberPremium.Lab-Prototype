// src/components/MobileAdminMenu.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  CalendarDays,
  Users,
  LogOut,
  Globe,
  Calendar as CalendarIcon,
  Bell,
  ShoppingBag,
  Package,
  Settings,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { BRAND_CONFIG } from "@/config/brand";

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
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem("admin_auth");
    sessionStorage.removeItem("admin_authenticated");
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

            <div className="mb-6 pb-4 border-b border-white/10">
              <div className="font-display text-xl font-bold text-gold">{BRAND_CONFIG.name}</div>
              <p className="text-xs text-muted font-mono uppercase mt-1">Admin Panel</p>
            </div>

            <nav className="flex flex-col gap-2 flex-grow overflow-y-auto">
              {links.map((l) => {
                const isActive = pathname === l.href;
                const Icon = l.icon;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium text-base",
                      isActive
                        ? "bg-gold/10 text-gold border border-gold/20"
                        : "text-muted hover:text-foreground hover:bg-white/5"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    {l.name}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-white/10 flex flex-col gap-2 mt-auto">
              <Link
                href="/"
                target="_blank"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 w-full text-left text-muted hover:text-foreground font-medium rounded-lg hover:bg-white/5 text-sm"
              >
                <Globe className="w-5 h-5" />
                Live Website
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 w-full text-left text-muted hover:text-red-400 font-medium rounded-lg hover:bg-white/5 text-sm cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
                Lock Portal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
