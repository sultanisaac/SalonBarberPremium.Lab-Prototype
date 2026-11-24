import type { Metadata } from "next";
import { Cinzel, Inter, DM_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { BRAND_CONFIG } from "@/config/brand";
import "./globals.css";
const cinzel = Cinzel({ subsets: ["latin"], variable: '--font-display' });
const inter = Inter({ subsets: ["latin"], variable: '--font-sans' });
const dmMono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: '--font-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_CONFIG.appUrl),
  title: "SBPlab | Salon Barber Premium",
  description: "Where Craft Meets Precision. Premium grooming experience tailored for you.",
  openGraph: {
    title: "SBPlab | Salon Barber Premium",
    description: "Where Craft Meets Precision. Premium grooming experience tailored for you.",
    url: "https://salonbarberpremiumlab-prototype.vercel.app/",
    siteName: "Salon Barber Premium",
    images: [
      {
        url: "/images/Hero-section.png",
        width: 1200,
        height: 630,
        alt: "Salon Barber Premium Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SBPlab | Salon Barber Premium",
    description: "Where Craft Meets Precision. Premium grooming experience tailored for you.",
    images: ["/images/Hero-section.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${cinzel.variable} ${dmMono.variable} antialiased relative min-h-screen`}>
        {children}
        <Toaster theme="dark" richColors position="bottom-right" />
      </body>
    </html>
  );
}
