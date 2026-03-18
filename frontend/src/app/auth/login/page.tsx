'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { setToken, setUser } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      setToken(data.access_token);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.full_name || data.user.email}!`);
      router.push(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'user' | 'admin') => {
    const creds = role === 'admin'
      ? { email: 'admin@govscheme.ai', password: 'Admin@123456' }
      : { email: 'demo@govscheme.ai', password: 'Demo@123456' };
    setForm(creds);
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.login(creds);
      setToken(data.access_token);
      setUser(data.user);
      toast.success('Demo login successful!');
      router.push(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      setError('Demo account not set up. Please register first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0f1f35] via-[#1e3a5f] to-[#1a4a2e] text-white relative overflow-hidden">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 30% 70%, rgba(255,153,51,0.15) 0%, transparent 50%)' }} />
        <div className="relative z-10 flex flex-col justify-center px-12">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF9933] to-[#f07010] flex items-center justify-center mb-6 shadow-xl">
            <span className="text-white font-bold text-lg">AI</span>
          </div>
          <h2 className="font-display font-bold text-4xl mb-4 leading-tight">
            Every Indian Deserves to Know Their Rights
          </h2>
          <p className="text-slate-300 text-lg leading-relaxed mb-8">
            Access 500+ government schemes explained in simple language across 10 Indian languages.
          </p>
          <div className="space-y-4">
            {[
              '✅ AI-powered scheme summaries',
              '🌍 10 Indian language support',
              '🎯 Personalized eligibility checker',
              '💬 24/7 AI chatbot assistance',
            ].map(f => (
              <p key={f} className="text-slate-300 text-sm">{f}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-[#2d5986] flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">AI</span>
              </div>
              <h1 className="font-display font-bold text-2xl text-slate-800">Welcome back</h1>
              <p className="text-slate-500 text-sm mt-1">Sign in to your account</p>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-4">
                <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    required
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">Password</label>
                  <Link href="/auth/forgot" className="text-xs text-[#1e3a5f] hover:underline">Forgot password?</Link>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    required
                    placeholder="Your password"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#1e3a5f] text-white font-semibold rounded-xl hover:bg-[#2d5986] transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-sm"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Demo buttons */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button onClick={() => handleDemoLogin('user')}
                className="py-2 border border-slate-300 text-slate-600 text-xs font-medium rounded-xl hover:bg-slate-50 transition-colors">
                Demo User
              </button>
              <button onClick={() => handleDemoLogin('admin')}
                className="py-2 border border-[#1e3a5f] text-[#1e3a5f] text-xs font-medium rounded-xl hover:bg-[#1e3a5f]/5 transition-colors">
                Demo Admin
              </button>
            </div>

            <p className="text-center text-sm text-slate-600 mt-6">
              Don't have an account?{' '}
              <Link href="/auth/register" className="text-[#1e3a5f] font-semibold hover:underline">
                Create free account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
