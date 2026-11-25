// src/app/admin/layout.tsx
export const dynamic = "force-dynamic";

import { PinProtection } from "@/components/PinProtection";
import { Sidebar } from "@/components/Sidebar";
import { MobileAdminMenu } from "@/components/MobileAdminMenu";
import { AdminHeader } from "@/components/AdminHeader";
import { fetchAllBookings } from "@/actions/booking";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const bookings = await fetchAllBookings();

  return (
    <PinProtection>
      <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground">
        <div className="flex flex-grow overflow-hidden">
          <Sidebar />
          <main className="flex-grow flex flex-col h-full overflow-hidden">
            {/* Desktop & Mobile Admin Top Bar */}
            <AdminHeader initialBookings={bookings} />

            {/* Mobile Header Sub-Bar */}
            <div className="md:hidden p-3 border-b border-white/10 flex justify-between items-center bg-background/90 backdrop-blur-md">
              <span className="text-xs font-mono text-muted uppercase">Navigation Menu</span>
              <MobileAdminMenu />
            </div>

            <div className="flex-grow p-6 md:p-10 overflow-y-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </PinProtection>
  );
}
