import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";
export const metadata: Metadata = {
  title: "Dashboard | Scalev POS",
  description: "Point of Sale Administration",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="min-h-screen">
        <Sidebar />
        <main className="md:ml-72 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </>
  );
}
