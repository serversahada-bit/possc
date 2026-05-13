import React from 'react';
import { Users, DollarSign, ShoppingCart, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Topbar simple untuk mobile */}
      <div className="md:hidden flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">MyDashboard</h1>
          <p className="text-xs text-gray-500">Modern Admin Panel</p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
          <p className="text-gray-500 mt-1">Monitor your performance and activity in one place.</p>
        </div>

        <div className="flex items-center gap-3">
          <button className="bg-white border border-purple-100 hover:border-purple-300 text-gray-700 px-4 py-2 rounded-2xl shadow-sm hover:shadow transition">
            Export
          </button>
          <button className="bg-gradient-to-r from-purple-700 to-purple-800 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-purple-200/50 hover:-translate-y-0.5 transition-all font-medium">
            + New Report
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Users</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">12,450</h2>
              <p className="text-sm text-green-500 mt-2">+8.2% this month</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center text-purple-700">
              <Users className="h-7 w-7" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Revenue</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">$38,240</h2>
              <p className="text-sm text-green-500 mt-2">+12.5% this month</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-700">
              <DollarSign className="h-7 w-7" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Orders</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">1,245</h2>
              <p className="text-sm text-green-500 mt-2">+5.1% this week</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center text-purple-700">
              <ShoppingCart className="h-7 w-7" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Conversion</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">24.8%</h2>
              <p className="text-sm text-red-500 mt-2">-1.4% this week</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-fuchsia-100 flex items-center justify-center text-fuchsia-700">
              <TrendingUp className="h-7 w-7" />
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Analytics Card */}
        <div className="xl:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200/60 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-800">Analytics Overview</h3>
              <p className="text-sm text-gray-500">Performance in the last 7 days</p>
            </div>
            <button className="px-4 py-2 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 transition">
              Weekly
            </button>
          </div>

          <div className="h-72 flex items-end gap-4">
            <div className="flex-1 bg-purple-200 rounded-t-2xl h-[45%]"></div>
            <div className="flex-1 bg-purple-300 rounded-t-2xl h-[70%]"></div>
            <div className="flex-1 bg-purple-400 rounded-t-2xl h-[55%]"></div>
            <div className="flex-1 bg-purple-500 rounded-t-2xl h-[85%]"></div>
            <div className="flex-1 bg-purple-600 rounded-t-2xl h-[65%]"></div>
            <div className="flex-1 bg-purple-700 rounded-t-2xl h-[90%]"></div>
            <div className="flex-1 bg-purple-800 rounded-t-2xl h-[75%]"></div>
          </div>

          <div className="grid grid-cols-7 text-center text-xs text-gray-400 mt-4">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>
        </div>

        {/* Activity Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/60 p-6">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-800">Recent Activity</h3>
            <p className="text-sm text-gray-500">Latest updates from the system</p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 flex items-center justify-center text-purple-700 font-bold">A</div>
              <div>
                <p className="font-medium text-gray-800">New user registered</p>
                <p className="text-sm text-gray-500">2 minutes ago</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-700 font-bold">B</div>
              <div>
                <p className="font-medium text-gray-800">Monthly report generated</p>
                <p className="text-sm text-gray-500">15 minutes ago</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 flex items-center justify-center text-purple-700 font-bold">C</div>
              <div>
                <p className="font-medium text-gray-800">Server backup completed</p>
                <p className="text-sm text-gray-500">1 hour ago</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-700 font-bold">D</div>
              <div>
                <p className="font-medium text-gray-800">New product added</p>
                <p className="text-sm text-gray-500">3 hours ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/60 p-6 overflow-x-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Latest Transactions</h3>
            <p className="text-sm text-gray-500">Recent payment activity</p>
          </div>
          <button className="px-4 py-2 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 transition">
            View All
          </button>
        </div>

        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-200/60">
              <th className="pb-4 font-medium">Customer</th>
              <th className="pb-4 font-medium">Date</th>
              <th className="pb-4 font-medium">Amount</th>
              <th className="pb-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="text-gray-700">
            <tr className="border-b border-slate-100/50">
              <td className="py-4">John Doe</td>
              <td className="py-4">09 Mar 2026</td>
              <td className="py-4">$320</td>
              <td className="py-4">
                <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-600">Paid</span>
              </td>
            </tr>
            <tr className="border-b border-slate-100/50">
              <td className="py-4">Sarah Lee</td>
              <td className="py-4">08 Mar 2026</td>
              <td className="py-4">$180</td>
              <td className="py-4">
                <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-600">Pending</span>
              </td>
            </tr>
            <tr className="border-b border-slate-100/50">
              <td className="py-4">Michael Tan</td>
              <td className="py-4">08 Mar 2026</td>
              <td className="py-4">$950</td>
              <td className="py-4">
                <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-600">Paid</span>
              </td>
            </tr>
            <tr>
              <td className="py-4">Amanda Rizky</td>
              <td className="py-4">07 Mar 2026</td>
              <td className="py-4">$410</td>
              <td className="py-4">
                <span className="px-3 py-1 text-sm rounded-full bg-red-100 text-red-600">Failed</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
