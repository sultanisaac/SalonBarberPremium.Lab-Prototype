import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen pt-12">
      <Header />
      <main className="flex-grow z-10">{children}</main>
      <Footer />
    </div>
  );
}
