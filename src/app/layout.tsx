import type { Metadata } from "next";
import { Playfair_Display, Inter, DM_Mono } from "next/font/google";
import "./globals.css";
import { PrototypeNotice } from "@/components/PrototypeNotice";

const playfair = Playfair_Display({ subsets: ["latin"], variable: '--font-display' });
const inter = Inter({ subsets: ["latin"], variable: '--font-sans' });
const dmMono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: '--font-mono' });

export const metadata: Metadata = {
  title: "SBPlab | Salon Barber Premium",
  description: "Where Craft Meets Precision. Premium grooming experience tailored for you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} ${dmMono.variable} antialiased relative min-h-screen`}>
        <PrototypeNotice />
        {children}
      </body>
    </html>
  );
}
