import { PinProtection } from "@/components/PinProtection";
import { Sidebar } from "@/components/Sidebar";
import { MobileAdminMenu } from "@/components/MobileAdminMenu";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PinProtection>
      <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground">
        <div className="flex flex-grow overflow-hidden">
        <Sidebar />
        <main className="flex-grow flex flex-col h-full overflow-hidden">
          {/* Mobile Header */}
          <div className="md:hidden p-4 border-b border-white/10 flex justify-between items-center bg-background/80 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-2">
              <div className="font-display text-xl font-bold text-gold">SBPlab Admin</div>
              <span className="text-[9px] uppercase font-mono tracking-wider bg-white/10 border border-white/20 text-white/70 px-2 py-0.5 rounded-full whitespace-nowrap">
                Prototype
              </span>
            </div>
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
