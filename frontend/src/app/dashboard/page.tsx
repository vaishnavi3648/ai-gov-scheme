'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, MessageCircle, Upload, User, Settings, ArrowRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/hooks/useAuth';
import { schemesAPI } from '@/lib/api';
import SchemeCard from '@/components/scheme/SchemeCard';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [recentSchemes, setRecentSchemes] = useState<any[]>([]);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    schemesAPI.list({ limit: 6 }).then(r => setRecentSchemes(r.data.schemes)).catch(() => {});
  }, [isAuthenticated, router]);

  if (!user) return null;

  const quickActions = [
    { label: 'Browse Schemes', icon: BookOpen, href: '/schemes', color: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
    { label: 'Upload Scheme', icon: Upload, href: '/upload', color: 'bg-green-50 text-green-600 hover:bg-green-100' },
    { label: 'AI Chat', icon: MessageCircle, href: '/chat', color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
    { label: 'My Profile', icon: Settings, href: '/profile', color: 'bg-amber-50 text-amber-600 hover:bg-amber-100' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-[#1e3a5f] to-[#2d5986] rounded-3xl p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl mb-1">
                Welcome back, {user.full_name?.split(' ')[0] || 'Friend'}! 👋
              </h1>
              <p className="text-slate-300">Discover and understand government schemes made for you.</p>
              {user.preferred_language && user.preferred_language !== 'en' && (
                <p className="text-xs text-[#FF9933] mt-1">Language preference: {user.preferred_language}</p>
              )}
            </div>
            <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/10 items-center justify-center text-3xl">
              🇮🇳
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {quickActions.map((action, i) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={action.href}
                className={`flex items-center gap-3 p-4 rounded-2xl border border-transparent ${action.color} transition-colors group`}>
                <div className="w-10 h-10 rounded-xl bg-white/60 flex items-center justify-center">
                  <action.icon size={20} />
                </div>
                <div>
                  <p className="font-semibold text-sm">{action.label}</p>
                  <p className="text-xs opacity-60 group-hover:opacity-80 transition-opacity flex items-center gap-1">
                    Open <ArrowRight size={10} />
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Profile completion nudge */}
        {(!user.state || !user.age) && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <User size={20} className="text-amber-600" />
              <div>
                <p className="font-semibold text-amber-800 text-sm">Complete your profile</p>
                <p className="text-xs text-amber-700">Add your state, age, and income to get personalized eligibility results</p>
              </div>
            </div>
            <Link href="/profile" className="px-4 py-2 bg-amber-600 text-white text-xs font-medium rounded-xl hover:bg-amber-700 transition-colors flex-shrink-0">
              Complete Profile
            </Link>
          </div>
        )}

        {/* Recent Schemes */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-xl text-[#1e3a5f]">Latest Schemes</h2>
            <Link href="/schemes" className="text-sm font-medium text-[#1e3a5f] hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentSchemes.map((scheme, i) => (
              <motion.div key={scheme.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <SchemeCard scheme={scheme} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
