'use server';

import { revalidatePath } from 'next/cache';
import fs from 'fs/promises';
import path from 'path';

export async function getLandingPages() {
  // Use dynamic require to prevent Next.js from bundling Prisma into the client
  const { prisma } = require('@/lib/prisma');
  
  const pages = await prisma.landing_pages.findMany({
    orderBy: { created_at: 'desc' }
  });
  
  return pages.map((page: any) => ({
    id: page.id.toString(),
    slug: page.slug,
    title: page.title || 'Landing Page',
    created_at: page.created_at ? page.created_at.toISOString() : null,
    updated_at: page.updated_at ? page.updated_at.toISOString() : null,
  }));
}

export async function getLandingPageById(id: string) {
  try {
    const { prisma } = require('@/lib/prisma');
    const page = await prisma.landing_pages.findUnique({
      where: { id: BigInt(id) }
    });
    if (!page) return null;
    return {
      id: page.id.toString(),
      slug: page.slug,
      title: page.title,
      html_content: page.html_content,
    };
  } catch (error) {
    console.error('Error fetching landing page by id:', error);
    return null;
  }
}

export async function saveLandingPage(formData: FormData) {
  try {
    const htmlContent = formData.get('htmlContent') as string;
    const id = formData.get('id') as string | null;

    let finalHtmlContent = htmlContent;
    
    // Inject toast script otomatis
    if (!finalHtmlContent.includes('scalev-toast-success')) {
      const script = `\n<script id="scalev-toast-success">
        document.addEventListener("DOMContentLoaded", function() {
          const urlParams = new URLSearchParams(window.location.search);
          if (urlParams.get('success') === 'true') {
            const toast = document.createElement('div');
            toast.innerHTML = '✅ Terimakasih telah membeli produk kami, Cs kami akan menghubungi anda.';
            toast.style.cssText = 'position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#10b981; color:white; padding:15px 25px; border-radius:8px; box-shadow:0 4px 15px rgba(0,0,0,0.2); z-index:9999; font-family:sans-serif; font-weight:bold; text-align:center; transition:opacity 0.5s ease; width:max-content; max-width:90%; line-height:1.5;';
            document.body.appendChild(toast);
            setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 500); }, 5000);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        });
      </script>\n`;
      if (finalHtmlContent.includes('</body>')) {
        finalHtmlContent = finalHtmlContent.replace('</body>', script + '</body>');
      } else {
        finalHtmlContent += script;
      }
    }

    const { prisma } = require('@/lib/prisma');
    let slug = '';
    let savedId = id || undefined;

    if (id) {
      // Update halaman yang sudah ada
      const existing = await prisma.landing_pages.findUnique({ where: { id: BigInt(id) } });
      if (!existing) return { success: false, error: 'Landing page tidak ditemukan' };
      
      slug = existing.slug;
      await prisma.landing_pages.update({
        where: { id: BigInt(id) },
        data: { html_content: finalHtmlContent }
      });
    } else {
      // Buat halaman baru
      const randomId = Math.floor(Math.random() * 100000);
      slug = `landing-page-baru-${randomId}`;

      const newPage = await prisma.landing_pages.create({
        data: {
          slug: slug,
          title: 'Landing Page Baru',
          html_content: finalHtmlContent,
        }
      });
      savedId = newPage.id.toString();
    }

    // Update / Buat file fisik .php di folder public
    const publicDir = path.join(process.cwd(), 'public');
    const filePath = path.join(publicDir, `${slug}.php`);
    await fs.writeFile(filePath, finalHtmlContent, 'utf8');

    revalidatePath(`/${slug}`);
    return { success: true, slug: slug, id: savedId };
  } catch (error) {
    console.error('Error saving landing page:', error);
    return { success: false, error: 'Gagal menyimpan landing page' };
  }
}

export async function deleteLandingPage(id: string) {
  try {
    const { prisma } = require('@/lib/prisma');
    
    const page = await prisma.landing_pages.findUnique({
      where: { id: BigInt(id) }
    });

    if (page) {
      await prisma.landing_pages.delete({
        where: { id: BigInt(id) }
      });

      const publicDir = path.join(process.cwd(), 'public');
      const filePath = path.join(publicDir, `${page.slug}.php`);
      try {
        await fs.unlink(filePath);
      } catch (err) {
        // Abaikan jika file tidak ditemukan
      }
    }

    revalidatePath('/dashboard/landing-pages');
    return { success: true };
  } catch (error) {
    console.error('Error deleting landing page:', error);
    return { success: false, error: 'Failed to delete landing page' };
  }
}

export async function updateLandingPageSlug(id: string, newSlug: string) {
  try {
    const { prisma } = require('@/lib/prisma');
    
    // Membersihkan dan memformat slug: huruf kecil, ubah spasi jadi strip
    const formattedSlug = newSlug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    
    if (!formattedSlug) {
      return { success: false, error: 'Nama URL tidak valid' };
    }

    const page = await prisma.landing_pages.findUnique({
      where: { id: BigInt(id) }
    });

    if (!page) {
      return { success: false, error: 'Landing page tidak ditemukan' };
    }
    
    // Cek apakah slug baru sudah dipakai oleh landing page lain
    const existingPage = await prisma.landing_pages.findUnique({
      where: { slug: formattedSlug }
    });
    
    if (existingPage && existingPage.id !== page.id) {
       return { success: false, error: 'URL sudah digunakan oleh landing page lain. Silakan pilih nama lain.' };
    }

    const oldSlug = page.slug;

    // Update database
    await prisma.landing_pages.update({
      where: { id: BigInt(id) },
      data: { slug: formattedSlug }
    });

    // Rename file fisik .php di folder public
    const publicDir = path.join(process.cwd(), 'public');
    const oldFilePath = path.join(publicDir, `${oldSlug}.php`);
    const newFilePath = path.join(publicDir, `${formattedSlug}.php`);
    
    try {
      await fs.access(oldFilePath);
      await fs.rename(oldFilePath, newFilePath);
    } catch (err) {
      // Jika file lama tidak ada, buat file baru menggunakan data dari database
      await fs.writeFile(newFilePath, page.html_content || '', 'utf8');
    }

    revalidatePath('/dashboard/landing-pages');
    return { success: true, newSlug: formattedSlug };
  } catch (error) {
    console.error('Error updating landing page slug:', error);
    return { success: false, error: 'Terjadi kesalahan sistem saat mengubah URL' };
  }
}
