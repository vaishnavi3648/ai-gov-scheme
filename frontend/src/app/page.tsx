'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Upload, MessageCircle, CheckCircle, Globe, Zap, Shield, ArrowRight, Sparkles, Users, BookOpen, TrendingUp } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SchemeCard from '@/components/scheme/SchemeCard';
import { schemesAPI } from '@/lib/api';

const HERO_STATS = [
  { label: 'Government Schemes', value: '500+', icon: BookOpen },
  { label: 'Citizens Helped', value: '1 Lakh+', icon: Users },
  { label: 'Languages Supported', value: '10', icon: Globe },
  { label: 'AI Accuracy', value: '94%', icon: TrendingUp },
];

const FEATURES = [
  {
    icon: Zap,
    title: 'AI Summarization',
    description: 'Upload any scheme PDF and get an instant, clear summary powered by BART/T5 models',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Globe,
    title: 'Multi-Language',
    description: 'Read schemes in Hindi, Bengali, Tamil, Telugu, Marathi, and 6 more Indian languages',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: CheckCircle,
    title: 'Eligibility Checker',
    description: 'Find out instantly if you qualify for any scheme based on your profile',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: MessageCircle,
    title: 'AI Chatbot',
    description: 'Ask anything about any scheme in plain language and get clear answers',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your data stays safe with JWT auth, Google OAuth, and encrypted storage',
    color: 'bg-red-50 text-red-600',
  },
  {
    icon: Upload,
    title: 'Easy Upload',
    description: 'Upload PDF or paste text of any government document for instant processing',
    color: 'bg-indigo-50 text-indigo-600',
  },
];

const CATEGORIES = [
  { name: 'Agriculture', emoji: '🌾', color: 'from-green-500 to-emerald-600' },
  { name: 'Health', emoji: '🏥', color: 'from-red-500 to-pink-600' },
  { name: 'Education', emoji: '📚', color: 'from-blue-500 to-indigo-600' },
  { name: 'Housing', emoji: '🏠', color: 'from-amber-500 to-orange-600' },
  { name: 'Employment', emoji: '💼', color: 'from-purple-500 to-violet-600' },
  { name: 'Women & Child', emoji: '👩', color: 'from-pink-500 to-rose-600' },
  { name: 'Financial Inclusion', emoji: '💰', color: 'from-teal-500 to-cyan-600' },
  { name: 'Skill Development', emoji: '🎯', color: 'from-orange-500 to-red-600' },
];

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [featuredSchemes, setFeaturedSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    schemesAPI.getFeatured()
      .then(r => setFeaturedSchemes(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) window.location.href = `/schemes?search=${encodeURIComponent(search)}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f1f35] via-[#1e3a5f] to-[#1a4a2e] text-white">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #FF9933 0%, transparent 50%), radial-gradient(circle at 80% 20%, #138808 0%, transparent 40%)' }}
        />
        <div className="absolute top-0 left-0 right-0 h-1 india-bar" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
              <Sparkles size={14} className="text-[#FF9933]" />
              <span>Powered by AI · 10 Indian Languages</span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-tight mb-6">
              Understand Any{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9933] to-[#fcd34d]">
                Government Scheme
              </span>{' '}
              in Minutes
            </h1>

            <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
              AI explains complex government schemes in simple language. Check eligibility,
              translate to your language, and chat with our AI assistant.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex gap-3 max-w-xl mx-auto mb-8">
              <div className="flex-1 relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search schemes... PM-KISAN, Ayushman Bharat..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF9933] focus:border-transparent backdrop-blur-sm"
                />
              </div>
              <button type="submit" className="px-6 py-3.5 bg-[#FF9933] hover:bg-[#f07010] text-white font-semibold rounded-xl transition-colors shadow-lg shadow-orange-900/30">
                Search
              </button>
            </form>

            <div className="flex flex-wrap justify-center gap-3">
              {[
                { label: 'Upload PDF', href: '/upload', icon: Upload },
                { label: 'Browse Schemes', href: '/schemes', icon: BookOpen },
                { label: 'Ask AI', href: '/chat', icon: MessageCircle },
              ].map(btn => (
                <Link key={btn.href} href={btn.href}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-medium transition-all">
                  <btn.icon size={15} />
                  {btn.label}
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mt-16"
          >
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="text-center p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
                <stat.icon size={20} className="text-[#FF9933] mx-auto mb-2" />
                <p className="font-display font-bold text-2xl text-white">{stat.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────────────── */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display font-bold text-3xl text-[#1e3a5f]">Browse by Category</h2>
            <p className="text-slate-600 mt-2">Find schemes relevant to your needs</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/schemes?category=${encodeURIComponent(cat.name)}`}
                  className="block p-4 bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md text-center transition-all group scheme-card">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${cat.color} mx-auto mb-2 flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform`}>
                    {cat.emoji}
                  </div>
                  <p className="text-xs font-semibold text-slate-700 leading-tight">{cat.name}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Schemes ───────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-display font-bold text-3xl text-[#1e3a5f]">Featured Schemes</h2>
              <p className="text-slate-600 mt-1">Most important schemes for Indian citizens</p>
            </div>
            <Link href="/schemes" className="flex items-center gap-1.5 text-sm font-medium text-[#1e3a5f] hover:text-[#2d5986] transition-colors">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 skeleton rounded-2xl" />
              ))}
            </div>
          ) : featuredSchemes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredSchemes.map((scheme, i) => (
                <motion.div
                  key={scheme.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <SchemeCard scheme={scheme} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <BookOpen size={40} className="mx-auto mb-3 text-slate-300" />
              <p>No schemes found. <Link href="/upload" className="text-[#1e3a5f] underline">Upload the first one!</Link></p>
            </div>
          )}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────── */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl text-[#1e3a5f]">Everything You Need</h2>
            <p className="text-slate-600 mt-2 max-w-xl mx-auto">AI-powered tools to help every citizen access their rights</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all"
              >
                <div className={`w-11 h-11 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon size={20} />
                </div>
                <h3 className="font-display font-semibold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-[#1e3a5f] to-[#1a4a2e] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display font-bold text-3xl sm:text-4xl mb-4">
            Start Exploring Government Schemes Today
          </h2>
          <p className="text-slate-300 text-lg mb-8">
            Free to use. No registration required for basic access.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/schemes" className="px-8 py-3.5 bg-[#FF9933] hover:bg-[#f07010] text-white font-semibold rounded-xl transition-colors shadow-lg">
              Browse Schemes
            </Link>
            <Link href="/auth/register" className="px-8 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-xl transition-colors">
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
