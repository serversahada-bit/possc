import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Scalev POS - Modern Point of Sale",
  description: "Advanced POS system built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} bg-slate-50 text-slate-800 font-sans antialiased selection:bg-purple-200 selection:text-purple-900`}>
        {children}
      </body>
    </html>
  );
}
