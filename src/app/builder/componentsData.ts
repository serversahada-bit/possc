import {
  Type, Image, Images, PlaySquare, Code,
  Box, List, MessageCircle, FormInput, LayoutTemplate,
  Layout, Minus, Anchor, Activity, FileCode, Layers,
  type LucideIcon
} from 'lucide-react';

export type SidebarCategory = {
  title: string;
  badge?: string;
  items: {
    title: string;
    icon: LucideIcon;
  }[];
};

export const sidebarCategories: SidebarCategory[] = [
  {
    title: "Teks & Media",
    items: [
      { title: "Teks", icon: Type },
      { title: "Gambar", icon: Image },
      { title: "Gambar Slider", icon: Images },
      { title: "YouTube", icon: PlaySquare },
      { title: "Embed", icon: Code }
    ]
  },
  {
    title: "Komponen Utama",
    items: [
      { title: "Tombol", icon: Box },
      { title: "Daftar", icon: List },
      { title: "Testimoni", icon: MessageCircle },
      { title: "FAQ", icon: List }
    ]
  },
  {
    title: "Formulir & Penjualan",
    items: [
      { title: "Form Pemesanan Online", icon: FormInput },
      { title: "Form Pemesanan", icon: FormInput },
      { title: "Sales Page", icon: LayoutTemplate }
    ]
  },
  {
    title: "Tata Letak & Efek",
    items: [
      { title: "Section", icon: Layout },
      { title: "Divider", icon: Minus },
      { title: "Scroll Target", icon: Anchor },
      { title: "Animation", icon: Activity },
      { title: "HTML", icon: FileCode },
      { title: "Lainnya", icon: Layers }
    ]
  }
];

export const widgetHtmlSnippets: Record<string, string> = {
  // Teks & Media
  "Teks": `<p style="margin: 1rem 0; font-size: 1rem; color: #4b5563; line-height: 1.75;">Teks paragraf Anda di sini. Silakan edit.</p>`,
  "Gambar": `<div style="margin: 1rem 0; text-align: center;"><img src="https://placehold.co/800x400/e2e8f0/64748b?text=Gambar" alt="Gambar" style="max-width: 100%; border-radius: 8px;" /></div>`,
  "Gambar Slider": `<div style="display: flex; gap: 1rem; overflow-x: auto; padding: 1rem 0; scroll-snap-type: x mandatory;">
  <img src="https://placehold.co/300x200/e2e8f0/64748b?text=Slide+1" style="border-radius: 8px; flex: 0 0 80%; scroll-snap-align: center;" />
  <img src="https://placehold.co/300x200/e2e8f0/64748b?text=Slide+2" style="border-radius: 8px; flex: 0 0 80%; scroll-snap-align: center;" />
  <img src="https://placehold.co/300x200/e2e8f0/64748b?text=Slide+3" style="border-radius: 8px; flex: 0 0 80%; scroll-snap-align: center;" />
</div>`,
  "YouTube": `<div style="margin: 1rem 0; position: relative; padding-bottom: 56.25%; height: 0; border-radius: 12px; overflow: hidden;"><iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allowfullscreen></iframe></div>`,
  "Embed": `<div style="margin: 1rem 0; padding: 1rem; border: 2px dashed #cbd5e1; border-radius: 8px; text-align: center; color: #64748b; font-family: monospace;">&lt;!-- Paste Embed Code Anda --&gt;</div>`,

  // Komponen Utama
  "Tombol": `<div style="margin: 1rem 0; text-align: center;"><a href="#" style="display: inline-block; padding: 0.8rem 2.5rem; background: #2563eb; color: white; font-weight: bold; border-radius: 99px; text-decoration: none; font-size: 1rem; box-shadow: 0 4px 14px rgba(37,99,235,0.3);">Klik Di Sini</a></div>`,
  "Daftar": `<ul style="margin: 1rem 0; padding-left: 1.5rem; color: #4b5563; line-height: 1.75; list-style-type: disc;"><li>Item pertama dalam daftar</li><li>Item kedua dalam daftar</li><li>Item ketiga dalam daftar</li></ul>`,
  "Testimoni": `<div style="margin: 1rem 0; padding: 1.5rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
  <p style="font-style: italic; color: #475569; margin-bottom: 1rem;">"Pelayanan sangat memuaskan, kualitas produk melebihi ekspektasi saya. Akan langganan terus!"</p>
  <div style="display: flex; align-items: center; gap: 0.75rem;">
    <div style="width: 48px; height: 48px; background: #e2e8f0; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #475569;">B</div>
    <div><strong style="color: #1e293b;">Budi Santoso</strong><br/><span style="color: #64748b; font-size: 0.85rem;">Pelanggan Setia</span></div>
  </div>
</div>`,
  "FAQ": `<div style="margin: 1rem 0; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
  <div style="padding: 1rem; background: #f8fafc; font-weight: bold; color: #1e293b; border-bottom: 1px solid #e2e8f0;">Q: Apakah produk ini bergaransi?</div>
  <div style="padding: 1rem; color: #475569; background: white;">A: Ya, semua produk kami bergaransi resmi selama 1 tahun penuh.</div>
</div>`,

  // Formulir & Penjualan
  "Form Pemesanan Online": `<div style="margin: 1rem 0; padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 12px; background: white; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
  <h3 style="font-size: 1.25rem; font-weight: bold; color: #1e293b; margin-bottom: 1rem; text-align: center;">Form Pemesanan Online</h3>
  <form action="/api/submit-order" method="POST">
    <div style="margin-bottom: 1rem;">
      <label style="display: block; font-weight: 600; margin-bottom: 0.5rem; color: #334155; font-size: 0.9rem;">Nama Lengkap</label>
      <input type="text" name="customer_name" required placeholder="Masukkan nama..." style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px;" />
    </div>
    <div style="margin-bottom: 1rem;">
      <label style="display: block; font-weight: 600; margin-bottom: 0.5rem; color: #334155; font-size: 0.9rem;">Nomor WhatsApp</label>
      <input type="tel" name="customer_phone" required placeholder="0812..." style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px;" />
    </div>
    <div style="margin-bottom: 1rem;">
      <label style="display: block; font-weight: 600; margin-bottom: 0.5rem; color: #334155; font-size: 0.9rem;">Alamat Lengkap</label>
      <textarea name="shipping_address" required rows="3" placeholder="Alamat rumah..." style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px;"></textarea>
    </div>
    <div style="margin-bottom: 1.5rem;">
      <label style="display: block; font-weight: 600; margin-bottom: 0.5rem; color: #334155; font-size: 0.9rem;">Metode Pembayaran</label>
      <select name="payment_method" style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px;">
        <option value="Transfer Bank">Transfer Bank (BCA/Mandiri/BRI)</option>
        <option value="COD">COD (Bayar di Tempat)</option>
        <option value="E-Wallet">E-Wallet (OVO/Gopay/Dana)</option>
      </select>
    </div>
    <button type="submit" style="width: 100%; padding: 0.875rem; background: #16a34a; color: white; font-weight: bold; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer;">Pesan Sekarang</button>
  </form>
</div>`,
  "Form Pemesanan": `<div style="margin: 1rem 0; padding: 1.5rem; background: #f8fafc; border-radius: 8px;">
  <form action="/api/submit-order" method="POST">
    <input type="text" name="customer_name" required placeholder="Nama Lengkap" style="width: 100%; padding: 0.75rem; margin-bottom: 0.75rem; border: 1px solid #cbd5e1; border-radius: 6px;" />
    <input type="tel" name="customer_phone" required placeholder="No. WA" style="width: 100%; padding: 0.75rem; margin-bottom: 0.75rem; border: 1px solid #cbd5e1; border-radius: 6px;" />
    <button type="submit" style="width: 100%; padding: 0.75rem; background: #0f172a; color: white; font-weight: bold; border: none; border-radius: 6px;">Kirim Formulir</button>
  </form>
</div>`,
  "Sales Page": `<div style="margin: 2rem 0; padding: 2rem; background: linear-gradient(180deg, #eff6ff 0%, #ffffff 100%); border-radius: 16px; text-align: center;">
  <h1 style="font-size: 2rem; font-weight: 900; color: #1e3a8a; line-height: 1.2; margin-bottom: 1rem;">Ubah Hidup Anda Hari Ini!</h1>
  <p style="font-size: 1.125rem; color: #475569; margin-bottom: 2rem;">Dapatkan rahasia sukses yang telah mengubah ribuan orang tanpa harus membuang waktu dan biaya mahal.</p>
  <img src="https://placehold.co/600x400/e2e8f0/64748b?text=Produk+Anda" style="width: 100%; border-radius: 12px; margin-bottom: 2rem; box-shadow: 0 10px 25px rgba(0,0,0,0.1);" />
  <div style="font-size: 1.5rem; font-weight: bold; color: #b91c1c; text-decoration: line-through; margin-bottom: 0.25rem;">Rp 999.000</div>
  <div style="font-size: 2.5rem; font-weight: 900; color: #16a34a; margin-bottom: 1.5rem;">Rp 299.000</div>
  <a href="#pesan" style="display: inline-block; padding: 1rem 2rem; background: #ea580c; color: white; font-weight: 900; font-size: 1.25rem; border-radius: 99px; text-decoration: none; text-transform: uppercase; box-shadow: 0 4px 15px rgba(234,88,12,0.4);">Ambil Promo Sekarang</a>
</div>`,

  // Tata Letak & Efek
  "Section": `<div style="padding: 3rem 1.5rem; background-color: #f1f5f9; margin: 1rem -1.5rem;">
  <h2 style="text-align: center; font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem; color: #0f172a;">Section Baru</h2>
  <p style="text-align: center; color: #64748b;">Isi konten section Anda di sini.</p>
</div>`,
  "Divider": `<hr style="margin: 2rem 0; border: none; height: 2px; background: #e2e8f0;" />`,
  "Scroll Target": `<div id="target-id" style="padding: 1rem; border: 2px dashed #94a3b8; border-radius: 8px; text-align: center; color: #94a3b8; margin: 1rem 0;">Target Scroll (Ubah ID ini di pengaturan)</div>`,
  "Animation": `<div style="margin: 1rem 0; padding: 2rem; background: #8b5cf6; color: white; text-align: center; border-radius: 12px; font-weight: bold;">Elemen Animasi</div>`,
  "HTML": `<div data-custom-html="true" style="margin: 1rem 0; padding: 1rem; background: #1e293b; color: #10b981; font-family: monospace; border-radius: 8px;">&lt;!-- Tulis HTML --&gt;</div>`,
  "Lainnya": `<div style="margin: 1rem 0; padding: 2rem; border: 1px dashed #cbd5e1; background: #f8fafc; border-radius: 8px; text-align: center; color: #94a3b8;">Komponen Lainnya</div>`
};
