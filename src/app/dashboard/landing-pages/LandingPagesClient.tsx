'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Filter, MoreHorizontal, CheckCircle2, Tag, Plus, ChevronDown, ExternalLink, Pencil, Trash2, Link as LinkIcon } from 'lucide-react';
import { deleteLandingPage, updateLandingPageSlug } from '@/app/actions/landingPageActions';

export default function LandingPagesClient({ pages }: { pages: any[] }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPages = pages.filter(page => 
    page.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    page.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Landing Pages</h1>
      </div>
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-800 text-white px-5 py-2.5 rounded-xl font-medium hover:from-purple-700 hover:to-purple-900 transition-all shadow-md shadow-purple-200"
          >
            <Plus className="w-5 h-5" />
            Create Landing Page
            <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isDropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsDropdownOpen(false)}
              ></div>
              <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl shadow-xl shadow-purple-900/10 border border-gray-100 py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                <Link href="/builder?type=sales" className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors">
                  Sales Page
                </Link>
                <Link href="/builder?type=checkout" className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors border-t border-gray-50">
                  Checkout Page
                </Link>
                <Link href="/builder?type=import" className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors border-t border-gray-50">
                  Import Sesama Scalev
                </Link>
                <Link href="/builder?type=blank" className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors border-t border-gray-50">
                  Blank Page
                </Link>
                <Link href="/builder?type=html" className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors border-t border-gray-50">
                  HTML Mode
                  <span className="bg-cyan-50 text-cyan-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">New</span>
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Cari landing page..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
            />
          </div>
          <button className="p-2.5 bg-white border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 whitespace-nowrap">Nama Landing Page</th>
                <th className="px-6 py-4 whitespace-nowrap">Slug / URL</th>
                <th className="px-6 py-4 whitespace-nowrap">Mode</th>
                <th className="px-6 py-4 whitespace-nowrap">Tags</th>
                <th className="px-6 py-4 whitespace-nowrap text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Tidak ada landing page ditemukan.
                  </td>
                </tr>
              ) : (
                filteredPages.map((page) => (
                  <tr key={page.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-purple-700 hover:text-purple-800 cursor-pointer">{page.title}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        Dibuat: {page.created_at ? new Date(page.created_at).toLocaleString('id-ID') : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/${page.slug}.html`} target="_blank" className="inline-flex items-center gap-1.5 text-blue-500 hover:text-blue-600 transition-colors group">
                        <span className="font-medium group-hover:underline">/{page.slug}.html</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-purple-50 text-purple-600 border border-purple-100">
                        Builder
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-purple-600 transition-colors">
                        <Tag className="w-3 h-3" /> Add Tag
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-green-50 text-green-600 uppercase tracking-wider border border-green-100">
                          Published
                        </span>
                        <button 
                          onClick={async () => {
                            const newSlug = window.prompt('Masukkan nama URL/Slug baru (tanpa .html):', page.slug);
                            if (newSlug && newSlug !== page.slug) {
                              const result = await updateLandingPageSlug(page.id, newSlug);
                              if (!result.success) {
                                alert('Gagal mengubah URL: ' + result.error);
                              }
                            }
                          }}
                          className="p-1.5 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors" 
                          title="Edit Link URL"
                        >
                          <LinkIcon className="w-4 h-4" />
                        </button>
                        <Link href={`/builder?id=${page.id}`} className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Page">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={async () => {
                            if (window.confirm('Apakah Anda yakin ingin menghapus landing page ini?')) {
                              const result = await deleteLandingPage(page.id);
                              if (!result.success) {
                                alert('Gagal menghapus landing page: ' + result.error);
                              }
                            }
                          }}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors" 
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
