import React, { useState, useEffect } from 'react';
import { Order, Restaurant, FoodItem, UserProfile } from '../../types';
import * as api from '../../api';
import {
  ShieldCheck,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Users,
  Store,
  Database,
  Search,
  Download,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  FileText,
  BarChart2,
  Settings,
  Filter,
  ChefHat,
  Bike,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface AdminDashboardProps {
  orders: Order[];
  restaurants: Restaurant[];
  foodItems: FoodItem[];
  customers: UserProfile[];
  onDeleteCustomer: (id: string) => void;
  onAddRestaurant: (r: Restaurant) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  orders,
  restaurants,
  foodItems,
  customers,
  onDeleteCustomer,
  onAddRestaurant,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'customers' | 'restaurants' | 'orders'>('analytics');
  const [customerSearch, setCustomerSearch] = useState('');
  const [directoryUsers, setDirectoryUsers] = useState<api.AppUserRecord[]>([]);
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<'all' | 'customer' | 'staff' | 'driver' | 'admin'>('all');

  const [error,setError] = useState('');
  useEffect(() => {
    let active=true;
    api.getAllUsers().then(list=>{if(active)setDirectoryUsers(list);}).catch(e=>{if(active)setError(e.message);});
    return ()=>{active=false;};
  },[customers]);
  async function handleDeleteUser(id:string) {
    if(!window.confirm('Remove this account?')) return;
    try {await api.deleteUser(id);setDirectoryUsers(prev=>prev.filter(u=>u.id!==id));onDeleteCustomer(id);}
    catch(e){setError(e instanceof Error ? e.message : 'Account removal failed.');}
  }
  const paidOrders=orders.filter(o=>o.paymentStatus==='Paid');
  const totalRevenue=paidOrders.reduce((sum,o)=>sum+o.total,0);
  const revenueTrendData=Array.from({length:7},(_,i)=>{
    const date=new Date(); date.setDate(date.getDate()-6+i);
    const daily=paidOrders.filter(o=>new Date(o.createdAt).toDateString()===date.toDateString());
    return {day:date.toLocaleDateString('en-IN',{weekday:'short'}),revenue:daily.reduce((n,o)=>n+o.total,0)};
  });
  const sold=new Map<string,number>();
  for (const order of orders) for (const item of order.items) {
    const category=item.food.category || 'Other';
    sold.set(category,(sold.get(category)||0)+item.quantity);
  }
  const colors=['#FF6B00','#FFC107','#0062a1','#2ECC71','#ba1a1a'];
  const categoryShareData=Array.from(sold,([name,value],i)=>({name,value,color:colors[i%colors.length]}));

  const handleExportCSV = () => {
    const headers = 'ID,Name,Email,Phone,Role,Details\n';
    const rows = directoryUsers.map((u) => {
      const details =
        u.role === 'customer'
          ? `Wallet: ${u.walletBalance || 0}`
          : u.role === 'staff'
          ? `${u.staffDesignation || 'Staff'} (${u.restaurantName || 'Station'})`
          : u.role === 'driver'
          ? `${u.vehicleType || 'Vehicle'}: ${u.vehicleNumber || 'Plate'}`
          : `Access: ${u.accessLevel || 'Full'}`;
      return [u.id,u.name,u.email,u.phone,u.role,details].map(v=>{
        const safe = /^[=+@\-\t\r]/.test(v) ? "'" + v : v;
        return '"' + safe.replaceAll('"','""') + '"';
      }).join(',');
    }).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HungryHub_Users_Directory_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {error && <p role="alert">{error}</p>}
      {/* Admin Header Banner */}
      <div className="p-6 rounded-[32px] bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
            <ShieldCheck className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Platform Admin Dashboard</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 font-mono text-[10px] font-bold uppercase">
                System Administration & Database Core
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Amrita School of Computing • Online Food Ordering System Database Management
            </p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Export Customer CSV</span>
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 soft-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">Total Sales Revenue</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-zinc-900 dark:text-zinc-100">₹{totalRevenue.toFixed(2)}</p>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
            Captured payments and collected cash
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 soft-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">Total Orders</span>
            <div className="p-2 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00]">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-zinc-900 dark:text-zinc-100">{orders.length}</p>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
            {paidOrders.length} paid orders
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 soft-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">Active Restaurants</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-zinc-900 dark:text-zinc-100">{restaurants.length}</p>
          <span className="text-[11px] text-zinc-400 mt-1 block">Listed in the catalog</span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 soft-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">Active Customers</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-zinc-900 dark:text-zinc-100">{customers.length}</p>
          <span className="text-[11px] text-zinc-400 mt-1 block">Registered in Database</span>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-xs font-bold">
        {[
          { id: 'analytics', label: 'Sales & Platform Charts', icon: <BarChart2 className="w-4 h-4" /> },
          { id: 'customers', label: `Users Directory (${directoryUsers.length || customers.length})`, icon: <Users className="w-4 h-4" /> },
          { id: 'restaurants', label: `Restaurants (${restaurants.length})`, icon: <Store className="w-4 h-4" /> },
          { id: 'orders', label: `Orders Log (${orders.length})`, icon: <FileText className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`pb-3.5 border-b-2 flex items-center gap-2 transition-all ${
              activeSubTab === tab.id
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* SubTab 1: Analytics & Charts */}
      {activeSubTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Trend Area Chart */}
          <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-4">
            <h4 className="font-display font-bold text-base text-zinc-900 dark:text-zinc-100">
              Weekly Revenue & Orders Trend
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueTrendData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF6B00" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#FF6B00" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="day" stroke="#888" fontSize={11} />
                  <YAxis stroke="#888" fontSize={11} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#FF6B00" fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cuisine Share Pie Chart */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-4">
            <h4 className="font-display font-bold text-base text-zinc-900 dark:text-zinc-100">
              Items ordered by category
            </h4>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryShareData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                    {categoryShareData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3 text-[11px] font-bold">
              {categoryShareData.map((c) => (
                <div key={c.name} className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span>{c.name} ({c.value} items)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SubTab 3: Comprehensive Multi-Role Users Directory */}
      {activeSubTab === 'customers' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {/* Search Bar */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search by name, email, or role..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Role Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-xs font-bold">
              {[
                { id: 'all', label: `All Users (${directoryUsers.length})` },
                { id: 'customer', label: `Customers (${directoryUsers.filter((u) => u.role === 'customer').length})` },
                { id: 'staff', label: `Kitchen Staff (${directoryUsers.filter((u) => u.role === 'staff').length})` },
                { id: 'driver', label: `Drivers (${directoryUsers.filter((u) => u.role === 'driver').length})` },
                { id: 'admin', label: `Admins (${directoryUsers.filter((u) => u.role === 'admin').length})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setSelectedRoleFilter(pill.id as any)}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                    selectedRoleFilter === pill.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-600 dark:text-zinc-300">
              <thead className="bg-zinc-100 dark:bg-zinc-800 font-bold uppercase tracking-wider text-[10px] text-zinc-500">
                <tr>
                  <th className="p-3 rounded-l-xl">User ID</th>
                  <th className="p-3">User Profile</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Role-Specific Attributes</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3 rounded-r-xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
                {directoryUsers
                  .filter((u) => {
                    const matchesFilter = selectedRoleFilter === 'all' || u.role === selectedRoleFilter;
                    const matchesSearch =
                      u.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                      u.email.toLowerCase().includes(customerSearch.toLowerCase()) ||
                      u.role.toLowerCase().includes(customerSearch.toLowerCase()) ||
                      (u.restaurantName && u.restaurantName.toLowerCase().includes(customerSearch.toLowerCase())) ||
                      (u.vehicleNumber && u.vehicleNumber.toLowerCase().includes(customerSearch.toLowerCase()));
                    return matchesFilter && matchesSearch;
                  })
                  .map((userRow) => {
                    const roleBadge = {
                      customer: {
                        bg: 'bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]/30',
                        label: 'Customer',
                        icon: <ShoppingBag className="w-3 h-3" />,
                      },
                      staff: {
                        bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
                        label: 'Kitchen Staff',
                        icon: <ChefHat className="w-3 h-3" />,
                      },
                      driver: {
                        bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
                        label: 'Delivery Partner',
                        icon: <Bike className="w-3 h-3" />,
                      },
                      admin: {
                        bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
                        label: 'Admin Root',
                        icon: <ShieldCheck className="w-3 h-3" />,
                      },
                    }[userRow.role] || { bg: 'bg-zinc-200 text-zinc-700', label: userRow.role, icon: null };

                    return (
                      <tr key={userRow.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                        <td className="p-3 font-mono font-bold text-indigo-600">#{userRow.id}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                              {userRow.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-zinc-900 dark:text-zinc-100">{userRow.name}</p>
                              <p className="text-[11px] text-zinc-400 font-mono">{userRow.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${roleBadge.bg}`}
                          >
                            {roleBadge.icon}
                            <span>{roleBadge.label}</span>
                          </span>
                        </td>
                        <td className="p-3">
                          {userRow.role === 'customer' && (
                            <span className="font-bold text-[#FF6B00]">
                              Wallet: ₹{(userRow.walletBalance || 0).toFixed(2)}
                            </span>
                          )}
                          {userRow.role === 'staff' && (
                            <div>
                              <p className="font-bold text-amber-600 dark:text-amber-400">
                                {userRow.staffDesignation || 'Kitchen Staff'}
                              </p>
                              <p className="text-[11px] text-zinc-400">
                                {userRow.restaurantName || 'Assigned Kitchen'}
                              </p>
                            </div>
                          )}
                          {userRow.role === 'driver' && (
                            <div>
                              <p className="font-bold text-emerald-600 dark:text-emerald-400">
                                {userRow.vehicleType || 'Vehicle'}:{' '}
                                <span className="font-mono">{userRow.vehicleNumber || 'N/A'}</span>
                              </p>
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                {userRow.driverStatus || 'Available'}
                              </span>
                            </div>
                          )}
                          {userRow.role === 'admin' && (
                            <span className="font-mono text-xs text-indigo-500 font-bold">
                              Access: {userRow.accessLevel || 'Full'} (Root)
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="text-zinc-600 dark:text-zinc-300 font-mono text-[11px]">
                            {userRow.phone || 'N/A'}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => handleDeleteUser(userRow.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Deactivate / Remove User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SubTab 4: Restaurant List */}
      {activeSubTab === 'restaurants' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {restaurants.map((rest) => (
            <div
              key={rest.id}
              className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md flex gap-4"
            >
              <img src={rest.image} alt={rest.name} className="w-20 h-20 rounded-2xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100 truncate">{rest.name}</h4>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-bold text-[10px]">
                    Approved
                  </span>
                </div>
                <p className="text-xs text-zinc-500 truncate">{rest.cuisine.join(', ')}</p>
                <p className="text-xs text-zinc-400 mt-1">{rest.address}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SubTab 5: Orders Log */}
      {activeSubTab === 'orders' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-4">
          <h4 className="font-display font-bold text-base text-zinc-900 dark:text-zinc-100">
            System Order Transactions
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-600 dark:text-zinc-300">
              <thead className="bg-zinc-100 dark:bg-zinc-800 font-bold uppercase tracking-wider text-[10px] text-zinc-500">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Restaurant</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="p-3 font-mono font-bold text-[#FF6B00]">{ord.id}</td>
                    <td className="p-3 font-bold text-zinc-900 dark:text-zinc-100">{ord.customerName}</td>
                    <td className="p-3">{ord.restaurantName}</td>
                    <td className="p-3">{ord.paymentMethod} ({ord.paymentStatus})</td>
                    <td className="p-3 font-bold">₹{ord.total.toFixed(2)}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 font-bold text-[10px] uppercase">
                        {ord.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
