import type { Metadata } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { Toaster } from "@/components/ui/sonner";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trading Journal | Track Your Performance",
  description:
    "Personal trading journal for tracking Indian index trading performance with P&L, ROI, equity tracking, and risk analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F2F4F7]">
        <Sidebar />
        <main className="ml-[72px] min-h-screen p-6 lg:p-8">
          <div className="page-enter mx-auto max-w-7xl">{children}</div>
        </main>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
