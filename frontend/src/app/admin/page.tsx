'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, BookOpen, MessageCircle, Eye, TrendingUp,
  Star, Trash2, ToggleLeft, ToggleRight, AlertCircle, Search
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { adminAPI } from '@/lib/api';
import { useAuthStore } from '@/hooks/useAuth';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#1e3a5f', '#FF9933', '#138808', '#2d5986', '#f07010', '#1a6b3c'];

export default function AdminPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [schemes, setSchemes] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'schemes' | 'analytics'>('overview');
  const [userSearch, setUserSearch] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin' && user?.role !== 'moderator') return;
    Promise.all([
      adminAPI.getStats(),
      adminAPI.getUsers(),
      adminAPI.getSchemes(),
      adminAPI.getAnalytics(),
    ]).then(([s, u, sc, an]) => {
      setStats(s.data);
      setUsers(u.data.users);
      setSchemes(sc.data.schemes);
      setAnalytics(an.data);
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle size={48} className="text-red-400 mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-slate-700">Access Denied</h2>
            <p className="text-slate-500 mt-1">Admin access required.</p>
            <Link href="/" className="mt-4 inline-block px-5 py-2 bg-[#1e3a5f] text-white rounded-xl text-sm">Go Home</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleToggleFeatured = async (id: string) => {
    try {
      await adminAPI.toggleFeatured(id);
      setSchemes(prev => prev.map(s => s.id === id ? { ...s, is_featured: !s.is_featured } : s));
      toast.success('Updated!');
    } catch { toast.error('Failed'); }
  };

  const handleDeleteScheme = async (id: string) => {
    if (!confirm('Delete this scheme?')) return;
    try {
      await adminAPI.deleteScheme(id);
      setSchemes(prev => prev.filter(s => s.id !== id));
      toast.success('Deleted!');
    } catch { toast.error('Failed to delete'); }
  };

  const handleToggleUser = async (id: string) => {
    try {
      const { data } = await adminAPI.toggleUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: data.is_active } : u));
      toast.success(data.message);
    } catch { toast.error('Failed'); }
  };

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'users', label: `Users (${users.length})` },
    { key: 'schemes', label: `Schemes (${schemes.length})` },
    { key: 'analytics', label: 'Analytics' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl text-[#1e3a5f]">Admin Dashboard</h1>
            <p className="text-slate-500 mt-1">Manage schemes, users, and analytics</p>
          </div>
          <span className="px-3 py-1 bg-[#1e3a5f] text-white text-xs font-medium rounded-full capitalize">{user.role}</span>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-2xl border border-slate-200 p-1.5 mb-6">
          {TABS.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === tab.key ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-24 skeleton rounded-2xl" />)}
          </div>
        ) : (
          <>
            {activeTab === 'overview' && stats && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                {/* Stats cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    { label: 'Total Users', value: stats.overview.total_users, icon: Users, color: 'bg-blue-50 text-blue-600' },
                    { label: 'Total Schemes', value: stats.overview.total_schemes, icon: BookOpen, color: 'bg-green-50 text-green-600' },
                    { label: 'Active Schemes', value: stats.overview.active_schemes, icon: TrendingUp, color: 'bg-amber-50 text-amber-600' },
                    { label: 'Total Chats', value: stats.overview.total_chats, icon: MessageCircle, color: 'bg-purple-50 text-purple-600' },
                    { label: 'Total Views', value: (stats.overview.total_views || 0).toLocaleString(), icon: Eye, color: 'bg-red-50 text-red-600' },
                  ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
                      <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
                        <s.icon size={20} />
                      </div>
                      <p className="font-display font-bold text-2xl text-slate-800">{s.value}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Category breakdown */}
                  {stats.category_breakdown?.length > 0 && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6">
                      <h3 className="font-display font-semibold text-slate-800 mb-4">Schemes by Category</h3>
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie data={stats.category_breakdown} cx="50%" cy="50%" outerRadius={80} dataKey="count" nameKey="category" label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                            {stats.category_breakdown.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Recent users */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h3 className="font-display font-semibold text-slate-800 mb-4">Recent Users</h3>
                    <div className="space-y-3">
                      {stats.recent_users?.map((u: any) => (
                        <div key={u.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2d5986] flex items-center justify-center text-white text-xs font-bold">
                            {u.full_name?.charAt(0) || u.email?.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">{u.full_name || 'Unknown'}</p>
                            <p className="text-xs text-slate-500 truncate">{u.email}</p>
                          </div>
                          <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full capitalize">{u.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                    <div className="relative flex-1 max-w-xs">
                      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type="text" value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search users..."
                        className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]" />
                    </div>
                    <span className="text-sm text-slate-500">{users.length} users</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wide">
                        <tr>
                          <th className="px-4 py-3 text-left">User</th>
                          <th className="px-4 py-3 text-left">Role</th>
                          <th className="px-4 py-3 text-left">Status</th>
                          <th className="px-4 py-3 text-left">Joined</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users
                          .filter(u => !userSearch || u.email.includes(userSearch) || u.full_name?.includes(userSearch))
                          .map(u => (
                            <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2d5986] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                    {u.full_name?.charAt(0) || u.email?.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-slate-700">{u.full_name || '—'}</p>
                                    <p className="text-xs text-slate-500">{u.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                                  u.role === 'admin' ? 'bg-red-100 text-red-700' :
                                  u.role === 'moderator' ? 'bg-purple-100 text-purple-700' :
                                  'bg-slate-100 text-slate-600'
                                }`}>{u.role}</span>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                  {u.is_active ? 'Active' : 'Disabled'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-500">
                                {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button onClick={() => handleToggleUser(u.id)}
                                  className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors" title="Toggle active">
                                  {u.is_active ? <ToggleRight size={18} className="text-green-500" /> : <ToggleLeft size={18} className="text-slate-400" />}
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'schemes' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wide">
                        <tr>
                          <th className="px-4 py-3 text-left">Scheme</th>
                          <th className="px-4 py-3 text-left">Category</th>
                          <th className="px-4 py-3 text-left">Status</th>
                          <th className="px-4 py-3 text-left">Views</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {schemes.map(s => (
                          <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-slate-700 line-clamp-1">{s.title}</p>
                              <p className="text-xs text-slate-500">{s.ai_processed ? '✅ AI Processed' : '⏳ Pending'}</p>
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">{s.category}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                {s.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">{(s.view_count || 0).toLocaleString()}</td>
                            <td className="px-4 py-3 text-right flex items-center justify-end gap-1">
                              <button onClick={() => handleToggleFeatured(s.id)}
                                className="p-1.5 hover:bg-amber-50 rounded-lg transition-colors" title="Toggle featured">
                                <Star size={16} className={s.is_featured ? 'text-amber-500 fill-amber-500' : 'text-slate-400'} />
                              </button>
                              <Link href={`/scheme/${s.id}`} className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500">
                                <Eye size={16} />
                              </Link>
                              <button onClick={() => handleDeleteScheme(s.id)}
                                className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400">
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'analytics' && analytics && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                {analytics.top_schemes?.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h3 className="font-display font-semibold text-slate-800 mb-4">Top Viewed Schemes</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={analytics.top_schemes.slice(0, 8)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="title" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(0, 15) + '...'} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="view_count" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {analytics.event_counts?.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h3 className="font-display font-semibold text-slate-800 mb-4">Event Breakdown</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {analytics.event_counts.map((e: any) => (
                        <div key={e.event_type} className="bg-slate-50 rounded-xl p-3 text-center">
                          <p className="font-bold text-2xl text-[#1e3a5f]">{e.count}</p>
                          <p className="text-xs text-slate-500 mt-0.5 capitalize">{e.event_type.replace('_', ' ')}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
