import { Copy, MessageCircle, MoreVertical, MoreHorizontal, Package } from 'lucide-react';

export default async function OrdersPage() {
  const { prisma } = require('@/lib/prisma');
  
  // Fetch orders dari database (beserta data item produk jika ada relasi)
  const orders = await prisma.out_orders.findMany({
    orderBy: { created_at_scalev: 'desc' },
    take: 50 // Batasi 50 data terbaru
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Orders</h1>
        <p className="text-gray-500 mt-2">Kelola semua pesanan pelanggan dari Landing Page Anda.</p>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[400px] overflow-hidden">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Package className="w-12 h-12 mb-4 opacity-50" />
            <p>Belum ada pesanan yang masuk.</p>
          </div>
        ) : (
          <div className="overflow-x-auto relative">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead className="bg-gray-50 border-b border-gray-200 text-[13px] text-gray-600 font-[600]">
                <tr>
                  <th className="px-4 py-3 sticky left-0 z-20 bg-gray-50 w-12 border-b border-gray-200">
                    <div className="h-[16px] w-[16px] rounded border-[2px] border-gray-300 bg-white"></div>
                  </th>
                  <th className="px-4 py-3 sticky left-[48px] z-20 bg-gray-50 whitespace-nowrap border-b border-gray-200">Detail Pesanan</th>
                  <th className="px-4 py-3 whitespace-nowrap border-b border-gray-200">Pelanggan</th>
                  <th className="px-4 py-3 whitespace-nowrap border-b border-gray-200">Tipe</th>
                  <th className="px-4 py-3 whitespace-nowrap border-b border-gray-200">Status</th>
                  <th className="px-4 py-3 whitespace-nowrap border-b border-gray-200">Produk</th>
                  <th className="px-4 py-3 whitespace-nowrap border-b border-gray-200">Komunikasi</th>
                  <th className="px-4 py-3 whitespace-nowrap border-b border-gray-200 text-center">Assignee</th>
                  <th className="px-4 py-3 whitespace-nowrap border-b border-gray-200">Total</th>
                  <th className="px-4 py-3 sticky right-0 z-20 bg-gray-50 w-12 border-b border-gray-200"></th>
                </tr>
              </thead>
              <tbody className="text-[14px]">
                {orders.map((order: any) => (
                  <tr key={order.id.toString()} className="border-b border-gray-100 hover:bg-gray-50 transition-colors group">
                    <td className="px-4 py-4 sticky left-0 z-10 bg-white group-hover:bg-gray-50">
                      <div className="h-[16px] w-[16px] cursor-pointer rounded border-[2px] border-gray-300"></div>
                    </td>
                    <td className="px-4 py-4 sticky left-[48px] z-10 bg-white group-hover:bg-gray-50">
                      <div className="flex items-start">
                        <div>
                          <a href="#" className="hover:underline">
                            <p className="font-[600] text-blue-600 leading-tight">
                              {order.order_id}
                            </p>
                            <p className="text-[12px] text-gray-500 mt-1">
                              {order.created_at_scalev ? new Date(order.created_at_scalev).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('.', ':') : '-'}
                            </p>
                          </a>
                        </div>
                        <Copy className="w-[14px] h-[14px] text-gray-400 ml-3 mt-1 cursor-pointer hover:text-gray-700" />
                      </div>
                    </td>
                    <td className="px-4 py-4 bg-white group-hover:bg-gray-50">
                      <p className="text-gray-900 leading-tight">
                        {order.customer_name || '-'}
                        <br />
                        <span className="text-[12px] text-gray-500 mt-0.5 inline-block">
                          {order.customer_phone || '-'}
                        </span>
                      </p>
                    </td>
                    <td className="px-4 py-4 bg-white group-hover:bg-gray-50">
                      <span className="bg-gray-100 text-gray-600 text-[12px] font-[500] px-2 py-1 rounded">Created</span>
                    </td>
                    <td className="px-4 py-4 bg-white group-hover:bg-gray-50">
                      <div className="flex w-full">
                        <span className={`px-2 py-1 text-[12px] font-[500] rounded ${order.status === 'NEW' || order.status === 'Unpaid' ? 'bg-yellow-50 text-yellow-600' : 'bg-green-50 text-green-600'}`}>
                          {order.status || 'Unpaid'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 bg-white group-hover:bg-gray-50">
                      <p className="text-gray-900 capitalize max-w-[200px] truncate" title="Produk Landing Page">
                        -
                      </p>
                    </td>
                    <td className="px-4 py-4 bg-white group-hover:bg-gray-50">
                      <div className="flex w-full items-center gap-x-2">
                        <a href={`https://api.whatsapp.com/send/?phone=${order.customer_phone?.replace(/\D/g,'')}`} target="_blank" className="w-[36px] h-[36px] rounded-full bg-green-50 flex items-center justify-center text-green-500 hover:bg-green-100 transition-colors">
                          <MessageCircle className="w-5 h-5" />
                        </a>
                        <div className="relative flex items-center justify-center w-[36px] h-[36px] rounded-full bg-gray-50 border border-gray-200 text-[14px] font-[600] text-gray-700 cursor-pointer hover:bg-gray-100">
                          W
                        </div>
                        <div className="relative flex items-center justify-center w-[36px] h-[36px] rounded-full bg-gray-50 border border-gray-200 text-[14px] font-[600] text-gray-700 cursor-pointer hover:bg-gray-100">
                          1
                        </div>
                        <div className="relative flex items-center justify-center w-[36px] h-[36px] rounded-full bg-gray-50 border border-gray-200 text-[14px] font-[600] text-gray-700 cursor-pointer hover:bg-gray-100">
                          2
                        </div>
                        <div className="relative flex items-center justify-center w-[30px] h-[30px] rounded-full hover:bg-gray-100 cursor-pointer text-gray-600">
                          <MoreVertical className="w-4 h-4" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 bg-white group-hover:bg-gray-50">
                      <p className="text-center text-gray-900">-</p>
                    </td>
                    <td className="px-4 py-4 bg-white group-hover:bg-gray-50">
                      Rp {Number(order.grand_total || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-4 sticky right-0 z-10 bg-white group-hover:bg-gray-50 text-right">
                      <MoreHorizontal className="w-6 h-6 text-gray-400 cursor-pointer inline-block hover:text-gray-700" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
