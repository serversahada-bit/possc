import { redirect } from 'next/navigation';

export default async function NotFound() {
  const { prisma } = require('@/lib/prisma');
  const fallbackPage = await prisma.landing_pages.findFirst({
    orderBy: { created_at: 'desc' }
  });

  if (fallbackPage) {
    redirect(`/${fallbackPage.slug}.html`);
  } else {
    redirect('/dashboard');
  }
}
