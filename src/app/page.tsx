import Link from 'next/link';
import { ArrowRight, BarChart3, ShieldCheck, Zap, Layers } from 'lucide-react';
import { redirect } from 'next/navigation';

export default async function LandingPage() {

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-50 selection:bg-purple-500/30 selection:text-purple-200">
      {/* Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-purple-600/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-600/20 blur-[150px] rounded-full pointer-events-none" />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <span className="text-white font-black text-lg tracking-wider">POS</span>
          </div>
          <span className="text-xl font-bold tracking-tight">Scalev</span>
        </div>
        <div className="flex items-center gap-4">
          <Link 
            href="/dashboard"
            className="hidden md:block text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Login Admin
          </Link>
          <Link
            href="/dashboard"
            className="group relative px-5 py-2.5 bg-white text-slate-900 text-sm font-semibold rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-2">
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-purple-100 to-indigo-100 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium mb-8 animate-fade-in-up">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          Scalev POS 2.0 is Here
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          Sistem Kasir <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
            Generasi Selanjutnya
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 mb-12 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          Tingkatkan efisiensi bisnis Anda dengan antarmuka modern, manajemen inventori cerdas, dan analitik data real-time dalam satu platform terpadu.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl text-white font-semibold text-lg shadow-[0_0_40px_-10px_rgba(147,51,234,0.5)] hover:shadow-[0_0_60px_-15px_rgba(147,51,234,0.7)] transition-all hover:-translate-y-1"
          >
            Masuk ke Dashboard
          </Link>
        </div>

        {/* Features Preview */}
        <div className="mt-32 grid md:grid-cols-4 gap-6 animate-fade-in-up" style={{ animationDelay: '500ms' }}>
          {[
            { icon: Zap, title: "Super Cepat", desc: "Performa secepat kilat dengan arsitektur Next.js terbaru." },
            { icon: Layers, title: "Manajemen Mudah", desc: "Kelola produk & inventori cabang dalam satu dashboard." },
            { icon: BarChart3, title: "Analitik Akurat", desc: "Pantau omzet dan performa bisnis secara real-time." },
            { icon: ShieldCheck, title: "Aman & Handal", desc: "Sistem terenkripsi untuk keamanan data transaksi." }
          ].map((feature, i) => (
            <div key={i} className="group p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 transition-all cursor-default">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 text-left">{feature.title}</h3>
              <p className="text-sm text-slate-400 text-left leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
