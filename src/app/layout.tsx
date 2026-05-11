import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "YeşilKöprü Portalı",
  description:
    "Karbon ayak izini ölç, atığını eşleştir, sürdürülebilir fabrikayı tasarla. Manisa OSB için yeşil dönüşüm portalı.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={inter.variable}>
      <body className="min-h-screen bg-background text-foreground font-sans">
        <TooltipProvider delayDuration={150}>
          <Navbar />
          <main className="min-h-[calc(100vh-64px-180px)]">{children}</main>
          <Footer />
          <Toaster richColors closeButton position="top-right" />
        </TooltipProvider>
      </body>
    </html>
  );
}
