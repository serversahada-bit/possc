import { redirect } from 'next/navigation';

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const { prisma } = require('@/lib/prisma');

  const page = await prisma.landing_pages.findUnique({
    where: {
      slug: resolvedParams.slug,
    },
  });

  if (!page) {
    // Cari landing page apa saja yang tersedia untuk dijadikan halaman default
    const fallbackPage = await prisma.landing_pages.findFirst({
      orderBy: { created_at: 'desc' }
    });
    
    if (fallbackPage) {
      redirect(`/${fallbackPage.slug}`);
    } else {
      redirect('/dashboard');
    }
  }

  const html = page.html_content;
  
  const headMatch = html.match(/<head[^>]*>([\s\S]*)<\/head>/i);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);

  const headContent = headMatch ? headMatch[1] : '';
  const bodyContent = bodyMatch ? bodyMatch[1] : html;

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: headContent }} />
      <div dangerouslySetInnerHTML={{ __html: bodyContent }} />
    </>
  );
}
