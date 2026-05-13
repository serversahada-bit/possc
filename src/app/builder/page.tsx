'use client';

import { Suspense, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronLeft, Save, Rocket, Monitor, Tablet, Smartphone, Search, ChevronRight, Settings, Navigation, Clock, Code2, Plus, CheckCircle2, Layers, Paintbrush, Eye, EyeOff, Trash2, ChevronDown, Type as TypeIcon, Image as ImageIcon, Box as BoxIcon, Minus as MinusIcon, AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, Italic, Underline, Copy, ArrowUp, ArrowDown, Sliders, X } from 'lucide-react';
import { sidebarCategories, widgetHtmlSnippets } from './componentsData';
import { builderScript } from './builderScript';
import { saveLandingPage, getLandingPageById, getLandingPages } from '@/app/actions/landingPageActions';

const rgbToHex = (rgb: string) => {
  if (!rgb) return '#000000';
  if (rgb.startsWith('#')) return rgb;
  const match = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return '#000000';
  return '#' + match.slice(1).map(x => parseInt(x).toString(16).padStart(2, '0')).join('');
};

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="flex h-screen w-full items-center justify-center bg-gray-50 text-gray-500 font-medium">Memuat Editor...</div>}>
      <BuilderContent />
    </Suspense>
  );
}

function BuilderContent() {
  const searchParams = useSearchParams();
  const pageId = searchParams.get('id');

  const [activeTab, setActiveTab] = useState('widget');
  const [openCategories, setOpenCategories] = useState<string[]>(['Teks & Media', 'Komponen Utama', 'Formulir & Penjualan', 'Tata Letak & Efek']);
  const [responsiveMode, setResponsiveMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [editorMode, setEditorMode] = useState<'builder' | 'html'>('builder');
  
  const [availablePages, setAvailablePages] = useState<{slug: string, title: string}[]>([]);
  const [linkType, setLinkType] = useState<'external'|'internal'>('external');
  
  const defaultHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Landing Page</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; background-color: #f3f4f6; }
    .container { max-width: 480px; margin: 0 auto; background-color: #ffffff; min-height: 100vh; overflow-x: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.05); }
  </style>
</head>
<body>
  <div class="container" style="min-height: 100vh; padding-bottom: 50px;">
  </div>
</body>
</html>`;

  const [canvasHtml, setCanvasHtml] = useState(defaultHtml);
  const [iframeHtml, setIframeHtml] = useState(defaultHtml);

  // Load data landing page dari database jika ada parameter ?id= di URL
  useEffect(() => {
    // Ambil daftar landing page
    getLandingPages().then(pages => {
      if (pages) setAvailablePages(pages);
    });

    if (pageId) {
      getLandingPageById(pageId).then((page) => {
        if (page && page.html_content) {
          // Auto-migrate desain lama 1024px ke desain Mobile 480px
          let loadedHtml = page.html_content;
          loadedHtml = loadedHtml.replace(
            '.container { max-width: 1024px; margin: 0 auto; padding: 2rem; }', 
            '.container { max-width: 480px; margin: 0 auto; background-color: #ffffff; min-height: 100vh; overflow-x: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.05); }'
          );
          loadedHtml = loadedHtml.replace(
            "body { font-family: 'Inter', sans-serif; }", 
            "body { font-family: 'Inter', sans-serif; background-color: #f3f4f6; }"
          );
          setCanvasHtml(loadedHtml);
          setIframeHtml(loadedHtml);
        }
      });
    }
  }, [pageId]);
  const [isDragging, setIsDragging] = useState(false);
  const [dropSuccess, setDropSuccess] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [rightTab, setRightTab] = useState<'layers' | 'style'>('layers');
  const [selectedLayerIdx, setSelectedLayerIdx] = useState<number | null>(null);
  const [hiddenLayers, setHiddenLayers] = useState<Set<number>>(new Set());
  const [selStyles, setSelStyles] = useState<Record<string,string>>({});
  const [selAttrs, setSelAttrs] = useState<Record<string,string>>({});
  const [selTag, setSelTag] = useState('');
  const [selText, setSelText] = useState('');
  const [insertTargetIdx, setInsertTargetIdx] = useState<number | null>(null);
  const [insertTargetTag, setInsertTargetTag] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const sendToIframe = useCallback((msg: Record<string,unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(msg, '*');
  }, []);

  // Parse HTML body to extract layers
  const parseLayers = useCallback((html: string) => {
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
    if (!bodyMatch) return [];
    const bodyContent = bodyMatch[1];
    
    const layers: { tag: string; preview: string; depth: number; startIdx: number; fullMatch: string }[] = [];
    // Match top-level and nested elements
    const tagRegex = /<(\w+)([^>]*)>([\s\S]*?)<\/\1>/g;
    let match;
    
    const extractElements = (content: string, depth: number, baseIdx: number) => {
      const elRegex = /<(\w+)([^>]*)>([\s\S]*?)<\/\1>/g;
      let m;
      while ((m = elRegex.exec(content)) !== null) {
        const tag = m[1];
        const attrs = m[2];
        const inner = m[3].trim();
        // Get preview text (first 40 chars of text content)
        const textOnly = inner.replace(/<[^>]*>/g, '').trim().slice(0, 40);
        const classMatch = attrs.match(/class="([^"]*)"/); 
        const preview = textOnly || (classMatch ? `.${classMatch[1].split(' ')[0]}` : tag);
        layers.push({
          tag,
          preview,
          depth,
          startIdx: baseIdx + (m.index || 0),
          fullMatch: m[0]
        });
        // Parse children (only 1 level deep for performance)
        if (depth < 2 && inner.includes('<')) {
          extractElements(inner, depth + 1, baseIdx + (m.index || 0) + m[0].indexOf(inner));
        }
      }
    };
    
    extractElements(bodyContent, 0, html.indexOf(bodyContent));
    return layers;
  }, []);

  const layers = parseLayers(canvasHtml);
  const selectedLayer = selectedLayerIdx !== null ? layers[selectedLayerIdx] : null;

  const getTagIcon = (tag: string) => {
    switch(tag) {
      case 'h1': case 'h2': case 'h3': case 'h4': case 'p': case 'span': case 'label': return TypeIcon;
      case 'img': return ImageIcon;
      case 'hr': return MinusIcon;
      default: return BoxIcon;
    }
  };

  const toggleLayerVisibility = (idx: number) => {
    setHiddenLayers(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const deleteLayer = (idx: number) => {
    const layer = layers[idx];
    if (!layer) return;
    setCanvasHtml(prev => prev.replace(layer.fullMatch, ''));
    setIframeKey(k => k + 1);
    setSelectedLayerIdx(null);
  };

  // Create interactive srcDoc by injecting the builder script
  const interactiveSrcDoc = useMemo(() => {
    if (editorMode !== 'builder') return iframeHtml;
    const bodyClose = iframeHtml.lastIndexOf('</body>');
    if (bodyClose === -1) return iframeHtml + builderScript;
    return iframeHtml.slice(0, bodyClose) + builderScript + iframeHtml.slice(bodyClose);
  }, [iframeHtml, editorMode]);

  // Listen for messages from iframe
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (!e.data?.type) return;
      if (e.data.type === 'b-select') {
        setSelTag(e.data.tag);
        setSelText(e.data.text);
        setSelStyles(e.data.styles || {});
        setSelAttrs(e.data.attrs || {});
        setRightTab('style');
        
        // Auto-detect link type
        if (e.data.tag === 'a' && e.data.attrs?.href) {
          if (e.data.attrs.href.startsWith('/')) setLinkType('internal');
          else setLinkType('external');
        }

        // Match layer
        const idx = layers.findIndex(l => l.tag === e.data.tag && l.preview.slice(0,30) === e.data.text.slice(0,30));
        if (idx !== -1) setSelectedLayerIdx(idx);
      }
      if (e.data.type === 'b-update') {
        setCanvasHtml(e.data.html);
      }
      if (e.data.type === 'b-deselect') {
        setSelectedLayerIdx(null);
        setSelTag('');
        setSelText('');
        setSelStyles({});
        setSelAttrs({});
      }
      if (e.data.type === 'b-request-widget') {
        setInsertTargetIdx(e.data.idx);
        setInsertTargetTag(e.data.tag || 'container');
        // Highlight in iframe
        iframeRef.current?.contentWindow?.postMessage({ type: 'b-highlight-container', idx: e.data.idx }, '*');
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [layers]);

  const setStyle = (prop: string, value: string) => {
    sendToIframe({ type: 'b-set-style', prop, value });
    setSelStyles(prev => ({ ...prev, [prop]: value }));
  };

  const setAttr = (prop: string, value: string) => {
    sendToIframe({ type: 'b-set-attr', prop, value });
    setSelAttrs(prev => ({ ...prev, [prop]: value }));
  };

  const handleUrlBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const val = e.target.value.trim();
    // Auto tambah https:// jika user mengetik google.com tanpa protokol
    if (val && !/^https?:\/\//i.test(val) && !/^mailto:/i.test(val) && !/^tel:/i.test(val) && !/^\//.test(val) && !/^#/.test(val)) {
      setAttr('href', `https://${val}`);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Batasi lebar maksimal 800px (sangat cukup untuk tampilan mobile/HP)
          const MAX_WIDTH = 800;
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Konversi ke format WebP dengan kualitas 80% (0.8)
            const webpBase64 = canvas.toDataURL('image/webp', 0.8);
            setAttr('src', webpBase64);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const setElementText = (value: string) => {
    sendToIframe({ type: 'b-set-text', value });
    setSelText(value);
  };

  const cancelInsertMode = () => {
    setInsertTargetIdx(null);
    setInsertTargetTag('');
    sendToIframe({ type: 'b-cancel-insert' });
  };

  const handleWidgetClick = (widgetTitle: string) => {
    const snippet = widgetHtmlSnippets[widgetTitle];
    if (!snippet) return;
    if (insertTargetIdx !== null) {
      // Insert into specific container
      sendToIframe({ type: 'b-insert-child', idx: insertTargetIdx, html: snippet });
      setInsertTargetIdx(null);
      setInsertTargetTag('');
    } else {
      // Insert at end of page (existing behavior)
      insertSnippet(widgetTitle);
    }
  };

  // Escape key cancels insert mode
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && insertTargetIdx !== null) cancelInsertMode();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [insertTargetIdx]);

  const handleDragStart = (e: React.DragEvent, widgetTitle: string) => {
    e.dataTransfer.setData('widget-title', widgetTitle);
    e.dataTransfer.effectAllowed = 'copy';
    setIsDragging(true);
    // Auto switch to builder to see the drop target
    setEditorMode('builder');
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const formData = new FormData();
      formData.append('htmlContent', canvasHtml);
      if (pageId) formData.append('id', pageId);

      // Jika pageId ada, ini akan melakukan UPDATE. Jika tidak, akan CREATE baru.
      const result = await saveLandingPage(formData);
      if (result.success && result.slug) {
        const baseUrl = window.location.origin;
        // Tidak menampilkan ekstensi di URL
        setPublishedUrl(`${baseUrl}/${result.slug}`);
        setShowPublishModal(true);
        
        // Update URL browser diam-diam agar tidak menimpa data lama jika disave lagi
        if (!pageId && result.id) {
          window.history.replaceState(null, '', `/builder?id=${result.id}`);
        }
      } else {
        alert('Gagal mempublikasikan landing page.');
      }
    } catch (error) {
      console.error(error);
      alert('Terjadi kesalahan.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('htmlContent', canvasHtml);
      if (pageId) formData.append('id', pageId);

      const result = await saveLandingPage(formData);
      if (result.success && result.slug) {
        // Update URL browser diam-diam jika ini halaman baru
        if (!pageId && result.id) {
          window.history.replaceState(null, '', `/builder?id=${result.id}`);
        }
        alert('Perubahan berhasil disimpan secara diam-diam!');
      } else {
        alert('Gagal menyimpan landing page.');
      }
    } catch (error) {
      console.error(error);
      alert('Terjadi kesalahan saat menyimpan.');
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(publishedUrl);
    alert('URL disalin ke clipboard!');
  };

  const insertSnippet = useCallback((widgetTitle: string) => {
    const snippet = widgetHtmlSnippets[widgetTitle];
    if (!snippet) return;

    setCanvasHtml(prev => {
      // Find the outermost container's closing tag before </body>
      const bodyCloseIdx = prev.lastIndexOf('</body>');
      if (bodyCloseIdx === -1) return prev + '\n' + snippet;

      const beforeBody = prev.slice(0, bodyCloseIdx);
      const afterBody = prev.slice(bodyCloseIdx);

      // Find last </div> which is the container close
      const lastDivClose = beforeBody.lastIndexOf('</div>');
      if (lastDivClose !== -1) {
        return prev.slice(0, lastDivClose) + '\n    ' + snippet + '\n  ' + prev.slice(lastDivClose);
      }
      return beforeBody + '\n' + snippet + '\n' + afterBody;
    });

    // Sinkronisasi iframeHtml agar widget baru muncul
    setIframeHtml(prev => {
      const bodyCloseIdx = prev.lastIndexOf('</body>');
      if (bodyCloseIdx === -1) return prev + snippet;
      const beforeBody = prev.slice(0, bodyCloseIdx);
      const afterBody = prev.slice(bodyCloseIdx);
      const lastDivClose = beforeBody.lastIndexOf('</div>');
      if (lastDivClose !== -1) {
        return prev.slice(0, lastDivClose) + '\n    ' + snippet + '\n  ' + prev.slice(lastDivClose);
      }
      return beforeBody + '\n' + snippet + '\n' + afterBody;
    });

    // Force iframe to re-render with new content
    setIframeKey(k => k + 1);

    // Show success feedback
    setDropSuccess(true);
    setTimeout(() => setDropSuccess(false), 1500);
  }, []);

  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const widgetTitle = e.dataTransfer.getData('widget-title');
    if (widgetTitle) {
      insertSnippet(widgetTitle);
    }
  }, [insertSnippet]);

  const handleCanvasDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const toggleCategory = (title: string) => {
    setOpenCategories(prev =>
      prev.includes(title)
        ? prev.filter(c => c !== title)
        : [...prev, title]
    );
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col font-sans overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-purple-100 flex items-center justify-between px-6 shrink-0 z-20 shadow-[0_4px_20px_-10px_rgba(147,51,234,0.1)]">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/landing-pages" className="hover:bg-purple-50 text-gray-500 hover:text-purple-700 p-2 rounded-xl transition-all">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-purple-800 text-white rounded-xl flex items-center justify-center font-bold text-sm shadow-md shadow-purple-200">
            S
          </div>
          <span className="font-bold text-gray-800 tracking-tight">Landing Page Studio <span className="text-gray-400 font-normal mx-2">|</span> Landing Page Baru</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex bg-gray-100 rounded-xl p-1 shadow-inner border border-gray-200/50">
            <button
              onClick={() => {
                setEditorMode('builder');
                setIframeHtml(canvasHtml);
              }}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${editorMode === 'builder'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              Builder
            </button>
            <button
              onClick={() => {
                setEditorMode('html');
                setIframeHtml(canvasHtml);
              }}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${editorMode === 'html'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <Code2 className="w-3.5 h-3.5" /> HTML Mode
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-white text-gray-700 px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm border border-gray-200 hover:bg-gray-50 transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" /> {isSaving ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button onClick={handlePublish} disabled={isPublishing} className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-lg shadow-purple-200 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed">
              <Rocket className="w-4 h-4" /> {isPublishing ? 'Menyimpan...' : 'Simpan & Terbitkan'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 64px)' }}>

        {/* Left Sidebar (Tools) */}
        <aside className="w-[320px] bg-white border-r border-gray-200 flex flex-col shrink-0 z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)] h-full">
          <div className="flex border-b border-gray-100 px-4 pt-3 gap-2 bg-white/50 backdrop-blur-sm shrink-0">
            <button
              className={`px-4 py-2.5 text-xs font-bold transition-all ${activeTab === 'widget' ? 'text-purple-700 border-b-2 border-purple-600' : 'text-gray-400 hover:text-gray-700'}`}
              onClick={() => setActiveTab('widget')}
            >
              Widget
            </button>
            <button
              className={`px-4 py-2.5 text-xs font-bold transition-all ${activeTab === 'components' ? 'text-purple-700 border-b-2 border-purple-600' : 'text-gray-400 hover:text-gray-700'}`}
              onClick={() => setActiveTab('components')}
            >
              Components
            </button>
            <button
              className={`px-4 py-2.5 text-xs font-bold transition-all ${activeTab === 'global' ? 'text-purple-700 border-b-2 border-purple-600' : 'text-gray-400 hover:text-gray-700'}`}
              onClick={() => setActiveTab('global')}
            >
              Global
            </button>
          </div>

          {/* Insert Mode Banner */}
          {insertTargetIdx !== null && (
            <div className="px-3 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white shrink-0 animate-pulse">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold">📦 Mode Insert ke &lt;{insertTargetTag}&gt;</p>
                  <p className="text-[10px] opacity-80">Klik widget untuk memasukkan</p>
                </div>
                <button onClick={cancelInsertMode} className="text-[10px] bg-white/20 hover:bg-white/30 px-2 py-1 rounded font-semibold transition-colors">Batal</button>
              </div>
            </div>
          )}

          {/* Search Bar */}
          <div className="p-3 border-b border-gray-100 shrink-0 bg-gray-50/30">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari Widget..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-gray-50/50 pb-10">
            {sidebarCategories.map((category, index) => {
              const isOpen = openCategories.includes(category.title);
              return (
                <div key={index} className="border-b border-gray-100">
                  <button
                    onClick={() => toggleCategory(category.title)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                      <span className="text-xs font-bold text-gray-700">{category.title}</span>
                    </div>
                    {category.badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${category.badge === 'Pro'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-purple-100 text-purple-700'
                        }`}>
                        {category.badge}
                      </span>
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 grid grid-cols-2 gap-2 bg-white">
                      {category.items.map((item, itemIdx) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={itemIdx}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item.title)}
                            onDragEnd={handleDragEnd}
                            onClick={() => handleWidgetClick(item.title)}
                            className={`flex flex-col items-center justify-center p-3 border rounded-lg hover:border-purple-300 hover:shadow-sm hover:-translate-y-0.5 transition-all bg-white group cursor-grab active:cursor-grabbing ${
                              insertTargetIdx !== null ? 'border-purple-200 ring-1 ring-purple-100 cursor-pointer' : 'border-gray-100'
                            }`}
                          >
                            <Icon className="w-5 h-5 text-gray-400 group-hover:text-purple-600 mb-2 transition-colors pointer-events-none" />
                            <span className="text-[11px] font-semibold text-gray-600 group-hover:text-purple-700 text-center leading-tight pointer-events-none">
                              {item.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer Sidebar (Settings, History, etc) */}
          <footer className="h-12 border-t border-gray-200 bg-white flex items-center justify-between px-3 shrink-0">
            <div className="flex items-center gap-1">
              <button className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors" title="Pengaturan">
                <Settings className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors" title="Struktur">
                <Navigation className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors" title="Riwayat">
                <Clock className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors" title="Mode Responsif">
                <Monitor className="w-4 h-4" />
              </button>
            </div>
          </footer>
        </aside>

        {/* Builder Canvas Area */}
        <main className="flex-1 bg-gray-100/80 overflow-hidden relative flex flex-col items-center py-6">
          {/* Canvas Toolbar */}
          <div className="w-full flex items-center justify-between mb-4 px-6">
            <div className="bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded text-xs font-medium shadow-sm">
              Hanya Anda yang sedang mengedit halaman ini
            </div>
            <div className="flex items-center bg-white border border-gray-200 rounded-lg shadow-sm p-1">
              <button
                onClick={() => setResponsiveMode('desktop')}
                className={`p-1.5 rounded transition-colors ${responsiveMode === 'desktop' ? 'bg-purple-100 text-purple-700' : 'text-gray-400 hover:text-gray-800'}`}
                title="Desktop"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setResponsiveMode('tablet')}
                className={`p-1.5 rounded transition-colors ${responsiveMode === 'tablet' ? 'bg-purple-100 text-purple-700' : 'text-gray-400 hover:text-gray-800'}`}
                title="Tablet (768px)"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setResponsiveMode('mobile')}
                className={`p-1.5 rounded transition-colors ${responsiveMode === 'mobile' ? 'bg-purple-100 text-purple-700' : 'text-gray-400 hover:text-gray-800'}`}
                title="Mobile (375px)"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Canvas Frame */}
          <div
            className={`bg-white min-h-[800px] shadow-2xl border flex flex-col relative transition-all duration-500 ease-in-out mx-auto ${responsiveMode === 'desktop'
                ? 'w-full max-w-5xl border-gray-200 rounded-sm p-8'
                : responsiveMode === 'tablet'
                  ? 'w-[768px] border-gray-300 rounded-lg p-6 shadow-xl'
                  : 'w-[375px] min-h-[667px] border-[6px] border-gray-800 rounded-[2rem] p-4 shadow-xl overflow-hidden'
              }`}
          >
            {/* Drop zone overlay - captures drag events above the iframe */}
            {isDragging && (
              <div
                className="absolute inset-0 z-30 bg-purple-500/10 border-2 border-dashed border-purple-400 rounded-lg flex items-center justify-center cursor-copy transition-all"
                onDrop={handleCanvasDrop}
                onDragOver={handleCanvasDragOver}
                onDragLeave={(e) => {
                  // Only hide if leaving the overlay itself, not entering a child
                  if (e.currentTarget === e.target) setIsDragging(false);
                }}
              >
                <div className="bg-white/90 backdrop-blur-sm px-6 py-4 rounded-xl shadow-lg border border-purple-200 flex flex-col items-center gap-2">
                  <Plus className="w-8 h-8 text-purple-500 animate-bounce" />
                  <p className="text-purple-700 font-bold text-sm">Lepaskan widget di sini</p>
                </div>
              </div>
            )}

            {/* Drop success feedback */}
            {dropSuccess && (
              <div className="absolute inset-0 z-30 bg-green-500/10 border-2 border-green-400 rounded-lg flex items-center justify-center pointer-events-none animate-pulse">
                <div className="bg-white/90 backdrop-blur-sm px-6 py-4 rounded-xl shadow-lg border border-green-200 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <p className="text-green-700 font-bold text-sm">Widget berhasil ditambahkan!</p>
                </div>
              </div>
            )}

            {/* Mobile notch */}
            {responsiveMode === 'mobile' && (
              <div className="w-24 h-5 bg-gray-800 rounded-b-xl mx-auto -mt-4 mb-4 relative z-10" />
            )}

            {editorMode === 'builder' ? (
              <iframe
                ref={iframeRef}
                key={iframeKey}
                srcDoc={interactiveSrcDoc}
                className="w-full flex-1 min-h-[600px] border-0 rounded-lg bg-white"
                title="Landing Page Preview"
                sandbox="allow-scripts allow-same-origin"
              />
            ) : (
              <div className="w-full h-full min-h-[600px] flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-bold text-gray-700">HTML Source Code</span>
                  </div>
                  <button
                    onClick={() => { navigator.clipboard.writeText(canvasHtml); }}
                    className="text-xs font-semibold text-purple-600 hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-all"
                  >
                    📋 Salin Kode
                  </button>
                </div>
                <textarea
                  className="w-full flex-1 bg-gray-900 text-green-400 font-mono text-sm p-4 rounded-xl border border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none leading-relaxed"
                  value={canvasHtml}
                  onChange={(e) => setCanvasHtml(e.target.value)}
                  spellCheck={false}
                />
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar (Layers & Properties) */}
        <aside className="w-[300px] bg-white border-l border-gray-200 flex flex-col shrink-0 z-10 shadow-[-4px_0_24px_rgba(0,0,0,0.02)] h-full">
          {/* Right Sidebar Tabs */}
          <div className="flex border-b border-gray-100 px-4 pt-3 gap-2 bg-white/50 backdrop-blur-sm shrink-0">
            <button
              className={`px-4 py-2.5 text-xs font-bold transition-all flex items-center gap-1.5 ${rightTab === 'layers' ? 'text-purple-700 border-b-2 border-purple-600' : 'text-gray-400 hover:text-gray-700'}`}
              onClick={() => setRightTab('layers')}
            >
              <Layers className="w-3.5 h-3.5" /> Layers
            </button>
            <button
              className={`px-4 py-2.5 text-xs font-bold transition-all flex items-center gap-1.5 ${rightTab === 'style' ? 'text-purple-700 border-b-2 border-purple-600' : 'text-gray-400 hover:text-gray-700'}`}
              onClick={() => setRightTab('style')}
            >
              <Paintbrush className="w-3.5 h-3.5" /> Style
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {rightTab === 'layers' ? (
              <div className="p-2">
                {/* Page Structure Header */}
                <div className="px-3 py-2 mb-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Struktur Halaman</p>
                </div>
                {layers.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Layers className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">Belum ada elemen</p>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {layers.map((layer, idx) => {
                      const TagIcon = getTagIcon(layer.tag);
                      const isSelected = selectedLayerIdx === idx;
                      const isHidden = hiddenLayers.has(idx);
                      return (
                        <div
                          key={idx}
                          className={`group flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all text-xs ${
                            isSelected
                              ? 'bg-purple-50 border border-purple-200'
                              : 'hover:bg-gray-50 border border-transparent'
                          } ${isHidden ? 'opacity-40' : ''}`}
                          style={{ paddingLeft: `${layer.depth * 16 + 8}px` }}
                          onClick={() => { setSelectedLayerIdx(idx); setRightTab('style'); }}
                        >
                          <ChevronDown className="w-3 h-3 text-gray-300 shrink-0" />
                          <TagIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-purple-600' : 'text-gray-400'}`} />
                          <span className={`truncate flex-1 font-medium ${isSelected ? 'text-purple-700' : 'text-gray-600'}`}>
                            <span className="text-blue-500 font-mono">&lt;{layer.tag}&gt;</span>{' '}
                            <span className="text-gray-400 font-normal">{layer.preview}</span>
                          </span>
                          <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(idx); }}
                              className="p-1 rounded hover:bg-gray-200 transition-colors"
                              title={isHidden ? 'Tampilkan' : 'Sembunyikan'}
                            >
                              {isHidden ? <EyeOff className="w-3 h-3 text-gray-400" /> : <Eye className="w-3 h-3 text-gray-400" />}
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); deleteLayer(idx); }}
                              className="p-1 rounded hover:bg-red-100 transition-colors"
                              title="Hapus"
                            >
                              <Trash2 className="w-3 h-3 text-red-400" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3">
                {selTag ? (
                  <div className="space-y-4">
                    {/* Element Info + Actions */}
                    <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <span className="text-purple-700 font-mono font-bold text-sm">&lt;{selTag}&gt;</span>
                        <p className="text-[11px] text-purple-500 truncate mt-0.5">{selText.slice(0,40)}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => sendToIframe({type:'b-duplicate'})} className="p-1.5 bg-white rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors" title="Duplikat"><Copy className="w-3.5 h-3.5 text-purple-600"/></button>
                        <button onClick={() => sendToIframe({type:'b-delete'})} className="p-1.5 bg-white rounded-lg border border-red-200 hover:bg-red-100 transition-colors" title="Hapus"><Trash2 className="w-3.5 h-3.5 text-red-500"/></button>
                      </div>
                    </div>

                    {/* Content */}
                    {selTag !== 'img' && (
                      <div>
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Konten</label>
                        <textarea className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none resize-none" rows={2} value={selText} onChange={e => setElementText(e.target.value)} />
                      </div>
                    )}

                    {/* Image Attributes */}
                    {selTag === 'img' && (
                      <div>
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Atribut Gambar</label>
                        <div className="space-y-2">
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Image URL (src)</label>
                            <input type="text" value={selAttrs.src || ''} onChange={e => setAttr('src', e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20" placeholder="https://..." />
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Atau Upload Gambar</label>
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Alt Text</label>
                            <input type="text" value={selAttrs.alt || ''} onChange={e => setAttr('alt', e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20" placeholder="Deskripsi gambar..." />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Link Attributes */}
                    {selTag === 'a' && (
                      <div>
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Atribut Link</label>
                        <div className="mb-2 flex gap-2 bg-gray-100 p-1 rounded-lg">
                          <button 
                            onClick={() => setLinkType('external')}
                            className={`flex-1 text-[10px] font-bold py-1.5 rounded-md transition-all ${linkType === 'external' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                          >
                            Eksternal
                          </button>
                          <button 
                            onClick={() => setLinkType('internal')}
                            className={`flex-1 text-[10px] font-bold py-1.5 rounded-md transition-all ${linkType === 'internal' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                          >
                            Landing Page
                          </button>
                        </div>

                        {linkType === 'external' ? (
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">URL (href)</label>
                            <input 
                              type="text" 
                              value={selAttrs.href || ''} 
                              onChange={e => setAttr('href', e.target.value)} 
                              onBlur={handleUrlBlur}
                              className="w-full p-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20" 
                              placeholder="https://..." 
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Pilih Halaman Tersedia</label>
                            <select 
                              value={selAttrs.href || ''} 
                              onChange={e => setAttr('href', e.target.value)}
                              className="w-full p-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                            >
                              <option value="">-- Pilih Halaman --</option>
                              {availablePages.map(p => (
                                <option key={p.slug} value={`/${p.slug}`}>{p.title} ({p.slug})</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Text Align */}
                    <div>
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Perataan Teks</label>
                      <div className="flex bg-gray-100 rounded-lg p-0.5">
                        {[{v:'left',I:AlignLeft},{v:'center',I:AlignCenter},{v:'right',I:AlignRight},{v:'justify',I:AlignJustify}].map(({v,I})=>(
                          <button key={v} onClick={()=>setStyle('textAlign',v)} className={`flex-1 p-1.5 rounded-md flex justify-center transition-all ${selStyles.textAlign===v?'bg-white shadow-sm text-purple-700':'text-gray-400 hover:text-gray-600'}`}><I className="w-3.5 h-3.5"/></button>
                        ))}
                      </div>
                    </div>

                    {/* Typography */}
                    <div>
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Tipografi</label>
                      <div className="space-y-2">
                        <select value={selStyles.fontFamily||''} onChange={e=>setStyle('fontFamily',e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                          <option value="Inter, sans-serif">Inter</option>
                          <option value="Arial, sans-serif">Arial</option>
                          <option value="Georgia, serif">Georgia</option>
                          <option value="monospace">Monospace</option>
                          <option value="'Segoe UI', sans-serif">Segoe UI</option>
                        </select>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Ukuran</label>
                            <select value={selStyles.fontSize||'16px'} onChange={e=>setStyle('fontSize',e.target.value)} className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                              {['12px','14px','16px','18px','20px','24px','28px','32px','36px','48px','64px'].map(s=><option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Tebal</label>
                            <select value={selStyles.fontWeight||'400'} onChange={e=>setStyle('fontWeight',e.target.value)} className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                              {['300','400','500','600','700','800','900'].map(w=><option key={w} value={w}>{w}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Line Height</label>
                            <select value={selStyles.lineHeight||'normal'} onChange={e=>setStyle('lineHeight',e.target.value)} className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                              {['normal','1','1.25','1.5','1.75','2','2.5'].map(v=><option key={v} value={v}>{v}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Transform</label>
                            <select value={selStyles.textTransform||'none'} onChange={e=>setStyle('textTransform',e.target.value)} className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                              {['none','uppercase','lowercase','capitalize'].map(v=><option key={v} value={v}>{v}</option>)}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Colors */}
                    <div>
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Warna</label>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-gray-400 mb-1 block">Teks</label>
                          <div className="flex items-center gap-2 p-1.5 border border-gray-200 rounded-lg bg-gray-50">
                            <input type="color" value={rgbToHex(selStyles.color)} onChange={e=>setStyle('color',e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                            <input type="text" value={selStyles.color||''} onChange={e=>setStyle('color',e.target.value)} className="flex-1 text-[10px] font-mono bg-transparent border-0 outline-none text-gray-500 w-0" />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-400 mb-1 block">Background</label>
                          <div className="flex items-center gap-2 p-1.5 border border-gray-200 rounded-lg bg-gray-50">
                            <input type="color" value={rgbToHex(selStyles.backgroundColor)} onChange={e=>setStyle('background',e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                            <input type="text" value={selStyles.backgroundColor||''} onChange={e=>setStyle('background',e.target.value)} className="flex-1 text-[10px] font-mono bg-transparent border-0 outline-none text-gray-500 w-0" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Spacing */}
                    <div>
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Spacing</label>
                      <div className="border border-gray-200 rounded-xl p-2 bg-gray-50/80 space-y-2">
                        <p className="text-[10px] text-gray-400 font-semibold text-center">Margin (px)</p>
                        <div className="grid grid-cols-4 gap-1">
                          {(['marginTop','marginRight','marginBottom','marginLeft'] as const).map(p=>(
                            <input key={p} type="number" placeholder={p.replace('margin','')} value={parseInt(selStyles[p])||0} onChange={e=>setStyle(p, (e.target.value || 0) + 'px')} className="p-1 border border-gray-200 rounded text-[10px] text-center bg-white w-full" />
                          ))}
                        </div>
                        <p className="text-[10px] text-purple-500 font-semibold text-center">Padding (px)</p>
                        <div className="grid grid-cols-4 gap-1">
                          {(['paddingTop','paddingRight','paddingBottom','paddingLeft'] as const).map(p=>(
                            <input key={p} type="number" placeholder={p.replace('padding','')} value={parseInt(selStyles[p])||0} onChange={e=>setStyle(p, (e.target.value || 0) + 'px')} className="p-1 border border-purple-200 rounded text-[10px] text-center bg-purple-50 w-full" />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Border */}
                    <div>
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Border</label>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-gray-400 mb-1 block">Radius</label>
                          <input type="text" value={selStyles.borderRadius||'0px'} onChange={e=>setStyle('borderRadius',e.target.value)} className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-400 mb-1 block">Style</label>
                          <select value={selStyles.borderStyle||'none'} onChange={e=>setStyle('borderStyle',e.target.value)} className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                            {['none','solid','dashed','dotted','double'].map(v=><option key={v}>{v}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Opacity */}
                    <div>
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex justify-between"><span>Opacity</span><span className="text-purple-600">{Math.round(parseFloat(selStyles.opacity||'1')*100)}%</span></label>
                      <input type="range" min="0" max="1" step="0.05" value={selStyles.opacity||'1'} onChange={e=>setStyle('opacity',e.target.value)} className="w-full accent-purple-600" />
                    </div>

                    {/* Display & Layout */}
                    <div>
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Display</label>
                      <select value={selStyles.display||'block'} onChange={e=>setStyle('display',e.target.value)} className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                        {['block','flex','inline-block','inline','grid','none'].map(v=><option key={v}>{v}</option>)}
                      </select>
                    </div>

                    {/* Flexbox Layout (shows if display is flex) */}
                    {(selStyles.display === 'flex' || (!selStyles.display && ['div','section','main'].includes(selTag))) && (
                      <div>
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block text-purple-600">Layout Flex</label>
                        <div className="space-y-2 p-2 border border-purple-100 bg-purple-50/30 rounded-lg">
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Arah (Direction)</label>
                            <select value={selStyles.flexDirection||'row'} onChange={e=>setStyle('flexDirection',e.target.value)} className="w-full p-1 border border-gray-200 rounded text-xs bg-white">
                              <option value="row">Horizontal (Row)</option>
                              <option value="column">Vertikal (Column)</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Perataan Utama (Justify)</label>
                            <select value={selStyles.justifyContent||'flex-start'} onChange={e=>setStyle('justifyContent',e.target.value)} className="w-full p-1 border border-gray-200 rounded text-xs bg-white">
                              <option value="flex-start">Kiri / Atas (Start)</option>
                              <option value="center">Tengah (Center)</option>
                              <option value="flex-end">Kanan / Bawah (End)</option>
                              <option value="space-between">Beri Jarak (Space Between)</option>
                              <option value="space-around">Beri Jarak (Space Around)</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 mb-1 block">Perataan Silang (Align Items)</label>
                            <select value={selStyles.alignItems||'stretch'} onChange={e=>setStyle('alignItems',e.target.value)} className="w-full p-1 border border-gray-200 rounded text-xs bg-white">
                              <option value="stretch">Penuh (Stretch)</option>
                              <option value="flex-start">Kiri / Atas (Start)</option>
                              <option value="center">Tengah (Center)</option>
                              <option value="flex-end">Kanan / Bawah (End)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Paintbrush className="w-10 h-10 text-gray-200 mb-3" />
                    <p className="text-sm font-semibold text-gray-400">Tidak ada elemen terpilih</p>
                    <p className="text-xs text-gray-300 mt-1">Klik elemen di canvas atau panel Layers<br/>untuk mengedit propertinya</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

      </div>

      {/* Publish Success Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button 
              onClick={() => setShowPublishModal(false)}
              className="absolute top-4 right-4 text-red-400 hover:text-red-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-8 pt-10 text-center flex flex-col items-center">
              {/* Success Icon */}
              <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center mb-5">
                <CheckCircle2 className="w-7 h-7 text-white" />
              </div>

              {/* Title & Description */}
              <h2 className="text-xl font-bold text-gray-900 mb-2">Landing Page Baru</h2>
              <p className="text-gray-500 text-sm">Your page is live and ready for visitor</p>
              <p className="text-gray-500 text-sm mb-6">Send traffic to your page!</p>

              {/* URL Input Box */}
              <div className="flex w-full border border-gray-200 rounded-md overflow-hidden mb-8">
                <input 
                  type="text" 
                  value={publishedUrl} 
                  readOnly 
                  className="flex-1 px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none"
                />
                <button 
                  onClick={copyToClipboard}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2 flex items-center gap-2 border-l border-gray-200 transition-colors"
                >
                  <Copy className="w-4 h-4" /> Copy URL
                </button>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between w-full">
                <Link href={publishedUrl.replace(window.location.origin, '')} target="_blank" className="flex items-center gap-2 text-[#0ea5e9] hover:text-sky-600 text-sm font-medium transition-colors">
                  <Eye className="w-4 h-4" /> View page
                </Link>
                <button 
                  onClick={() => setShowPublishModal(false)}
                  className="bg-[#0ea5e9] hover:bg-sky-600 text-white px-6 py-2 rounded text-sm font-medium transition-colors"
                >
                  Finish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
