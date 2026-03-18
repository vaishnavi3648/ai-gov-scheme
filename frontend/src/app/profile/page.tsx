'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Check } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/hooks/useAuth';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'hi', name: 'Hindi (हिंदी)' },
  { code: 'bn', name: 'Bengali (বাংলা)' }, { code: 'te', name: 'Telugu (తెలుగు)' },
  { code: 'mr', name: 'Marathi (मराठी)' }, { code: 'ta', name: 'Tamil (தமிழ்)' },
  { code: 'gu', name: 'Gujarati (ગુજરાતી)' }, { code: 'kn', name: 'Kannada (ಕನ್ನಡ)' },
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh'
];

export default function ProfilePage() {
  const { user, setUser, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    preferred_language: user?.preferred_language || 'en',
    state: user?.state || '',
    age: user?.age?.toString() || '',
    occupation: user?.occupation || '',
    annual_income: user?.annual_income?.toString() || '',
  });

  if (!isAuthenticated) {
    router.push('/auth/login');
    return null;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile({
        full_name: form.full_name || undefined,
        preferred_language: form.preferred_language,
        state: form.state || undefined,
        age: form.age ? parseInt(form.age) : undefined,
        occupation: form.occupation || undefined,
        annual_income: form.annual_income ? parseInt(form.annual_income) : undefined,
      });
      setUser(data);
      setSaved(true);
      toast.success('Profile updated!');
      setTimeout(() => setSaved(false), 2000);
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-10 w-full">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl text-[#1e3a5f]">My Profile</h1>
          <p className="text-slate-600 mt-1">Update your details for better eligibility matching</p>
        </div>

        {/* Avatar */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-4">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.full_name || ''} className="w-16 h-16 rounded-2xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF9933] to-[#f07010] flex items-center justify-center">
                <span className="text-white font-bold text-2xl">{user?.full_name?.charAt(0) || user?.email?.charAt(0)}</span>
              </div>
            )}
            <div>
              <p className="font-display font-semibold text-lg text-slate-800">{user?.full_name || 'User'}</p>
              <p className="text-slate-500 text-sm">{user?.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 bg-[#1e3a5f]/10 text-[#1e3a5f] text-xs rounded-full capitalize">{user?.role}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-semibold text-slate-800">Personal Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input type="text" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                  placeholder="Your full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Language</label>
                <select value={form.preferred_language} onChange={e => setForm(f => ({ ...f, preferred_language: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]">
                  {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">State</label>
                <select value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]">
                  <option value="">Select state</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Age (years)</label>
                <input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                  placeholder="Your age" min={1} max={120}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Occupation</label>
                <input type="text" value={form.occupation} onChange={e => setForm(f => ({ ...f, occupation: e.target.value }))}
                  placeholder="e.g. Farmer, Student, Salaried"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Annual Income (₹)</label>
                <input type="number" value={form.annual_income} onChange={e => setForm(f => ({ ...f, annual_income: e.target.value }))}
                  placeholder="e.g. 250000" min={0}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]" />
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="w-full py-3 bg-[#1e3a5f] text-white font-semibold rounded-xl hover:bg-[#2d5986] transition-colors disabled:opacity-60 flex items-center justify-center gap-2 text-sm shadow-sm">
            {saving ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
            ) : saved ? (
              <><Check size={18} /> Saved!</>
            ) : (
              <><Save size={18} /> Save Changes</>
            )}
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
}
