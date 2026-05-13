'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingCart, Package, List, Store, Settings, FileText } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const isDashboard = pathname === '/dashboard';
  const isOrder = pathname.startsWith('/dashboard/orders');
  const isProduct = pathname.startsWith('/dashboard/products');
  const isInventory = pathname.startsWith('/dashboard/inventory');
  const isStore = pathname.startsWith('/dashboard/stores');
  const isLandingPage = pathname.startsWith('/dashboard/landing-pages');
  const isSetting = pathname.startsWith('/dashboard/settings');

  const activeClass =
    'bg-gradient-to-r from-purple-700 to-purple-800 text-white font-semibold shadow-lg shadow-purple-200/50 translate-x-1';
  const inactiveClass =
    'text-gray-500 hover:bg-purple-50 hover:text-purple-700 hover:translate-x-1';

  return (
    <aside className="hidden md:flex md:flex-col md:w-72 md:h-screen md:fixed md:left-0 md:top-0 bg-white/80 backdrop-blur-xl border-r border-gray-100 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-40 transition-all">
      {/* Logo */}
      <div className="px-6 py-8 border-b border-gray-100/50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center shadow-md shadow-purple-200">
            <span className="text-white font-black text-xl tracking-wider">POS</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 tracking-tight">Scalev</h2>
            <p className="text-xs font-medium text-purple-600 uppercase tracking-widest mt-0.5">Admin Base</p>
          </div>
        </div>
      </div>

      {/* User Card */}
      <div className="px-6 py-6">
        <div className="relative overflow-hidden bg-purple-50 rounded-2xl p-4 border border-purple-100/50 group hover:bg-purple-100 transition-colors">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-200 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-500"></div>
          <div className="relative z-10">
            <p className="text-xs font-medium text-purple-600/80 mb-1">Welcome back,</p>
            <h3 className="text-base font-bold text-gray-800">Admin User</h3>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pb-6">


        <p className="px-4 text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-3 mt-2">Main Menu</p>

        {/* Dashboard */}
        <Link
          href="/dashboard"
          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
            isDashboard ? activeClass : inactiveClass
          }`}
        >
          <Home className="h-5 w-5" />
          <span className="text-sm">Dashboard</span>
        </Link>

        {/* Order */}
        <Link
          href="/dashboard/orders"
          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
            isOrder ? activeClass : inactiveClass
          }`}
        >
          <ShoppingCart className="h-5 w-5" />
          <span className="text-sm">Order</span>
        </Link>

        {/* Produk */}
        <Link
          href="/dashboard/products"
          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
            isProduct ? activeClass : inactiveClass
          }`}
        >
          <Package className="h-5 w-5" />
          <span className="text-sm">Produk</span>
        </Link>

        {/* Inventori */}
        <Link
          href="/dashboard/inventory"
          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
            isInventory ? activeClass : inactiveClass
          }`}
        >
          <List className="h-5 w-5" />
          <span className="text-sm">Inventori</span>
        </Link>

        {/* Store */}
        <Link
          href="/dashboard/stores"
          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
            isStore ? activeClass : inactiveClass
          }`}
        >
          <Store className="h-5 w-5" />
          <span className="text-sm">Store</span>
        </Link>

        <div className="h-4"></div>
        <p className="px-4 text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-3">System</p>

        {/* Landing Pages */}
        <Link
          href="/dashboard/landing-pages"
          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
            isLandingPage ? activeClass : inactiveClass
          }`}
        >
          <FileText className="h-5 w-5" />
          <span className="text-sm">Landing Pages</span>
        </Link>

        {/* Settings */}
        <Link
          href="/dashboard/settings"
          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
            isSetting ? activeClass : inactiveClass
          }`}
        >
          <Settings className="h-5 w-5" />
          <span className="text-sm">Settings</span>
        </Link>
      </nav>
    </aside>
  );
}
