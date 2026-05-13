import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    // Dynamic import to avoid Prisma client bundling issues
    const { prisma } = require('@/lib/prisma');
    
    const formData = await request.formData();
    
    const customer_name = formData.get('customer_name') as string || '';
    const customer_phone = formData.get('customer_phone') as string || '';
    const shipping_address = formData.get('shipping_address') as string || '';
    const payment_method = formData.get('payment_method') as string || '';
    const redirect_url = formData.get('redirect_url') as string || '';

    // Generate unique order ID
    const orderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    await prisma.out_orders.create({
      data: {
        order_id: orderId,
        customer_name,
        customer_phone,
        shipping_address,
        payment_method,
        status: 'Unpaid', // Default status
        created_at_scalev: new Date(),
        grand_total: 0
      }
    });

    // Jika ada redirect url spesifik, gunakan itu
    if (redirect_url) {
      return NextResponse.redirect(new URL(redirect_url, request.url), 302);
    }

    // Jika tidak, kembalikan ke halaman sebelumnya dengan pesan sukses
    const referer = request.headers.get('referer');
    if (referer) {
      const url = new URL(referer);
      url.searchParams.set('success', 'true');
      return NextResponse.redirect(url.toString(), 302);
    }

    return NextResponse.json({ success: true, message: 'Pesanan berhasil dibuat' });
  } catch (error) {
    console.error('Error submitting order:', error);
    return NextResponse.json({ success: false, error: 'Gagal mengirim pesanan' }, { status: 500 });
  }
}
