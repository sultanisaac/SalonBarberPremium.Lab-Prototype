"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Users, LogOut, Globe, Calendar as CalendarIcon, Bell, ShoppingBag, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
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
    <aside className="w-64 border-r border-white/10 bg-background/50 h-screen sticky top-0 flex flex-col hidden md:flex">
      <div className="p-6 border-b border-white/10 flex flex-col items-start">
        <Link href="/" className="inline-flex items-center gap-2 mb-2">
          <img src="/Logo/sbp-logo.png" alt="SBP Logo" className="h-8 w-auto object-contain" />
          <span className="text-[9px] uppercase font-mono tracking-wider bg-white/10 border border-white/20 text-white/70 px-2 py-0.5 rounded-full whitespace-nowrap">
            Prototype
          </span>
        </Link>
        <p className="text-xs text-muted font-mono uppercase tracking-wider">Admin Panel</p>
      </div>
      
      <nav className="p-4 flex flex-col gap-2">
        {links.map(l => {
          const isActive = pathname === l.href;
          const Icon = l.icon;
          return (
            <Link 
              key={l.href} 
              href={l.href} 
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
    </aside>
  );
}
