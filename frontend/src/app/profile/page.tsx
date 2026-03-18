'use client';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

import { useState, useEffect } from 'react';
import { Save, Check } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'te', name: 'Telugu' },
  { code: 'ta', name: 'Tamil' },
  { code: 'mr', name: 'Marathi' },
];

const STATES = ['Andhra Pradesh','Telangana','Maharashtra','Karnataka','Tamil Nadu','Gujarat','Rajasthan','Uttar Pradesh','West Bengal','Delhi'];

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ full_name:'', preferred_language:'en', state:'', age:'', occupation:'', annual_income:'' });

  useEffect(() => {
    authAPI.getMe().then(r => {
      setUser(r.data);
      setForm({ full_name:r.data.full_name||'', preferred_language:r.data.preferred_language||'en', state:r.data.state||'', age:r.data.age?.toString()||'', occupation:r.data.occupation||'', annual_income:r.data.annual_income?.toString()||'' });
    }).catch(() => { window.location.href='/auth/login'; });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      await authAPI.updateProfile({ full_name:form.full_name||undefined, preferred_language:form.preferred_language, state:form.state||undefined, age:form.age?parseInt(form.age):undefined, occupation:form.occupation||undefined, annual_income:form.annual_income?parseInt(form.annual_income):undefined });
      setSaved(true); toast.success('Profile updated!'); setTimeout(()=>setSaved(false),2000);
    } catch { toast.error('Failed'); } finally { setSaving(false); }
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin"/></div>;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar/>
      <div className="max-w-2xl mx-auto px-4 py-10 w-full">
        <h1 className="font-display font-bold text-3xl text-[#1e3a5f] mb-8">My Profile</h1>
        <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          {[{key:'full_name',label:'Full Name',type:'text'},{key:'age',label:'Age',type:'number'},{key:'occupation',label:'Occupation',type:'text'},{key:'annual_income',label:'Annual Income (Rs)',type:'number'}].map(f=>(
            <div key={f.key}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{f.label}</label>
              <input type={f.type} value={form[f.key as keyof typeof form]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"/>
            </div>
          ))}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
            <select value={form.state} onChange={e=>setForm(p=>({...p,state:e.target.value}))} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]">
              <option value="">Select state</option>
              {STATES.map(s=><option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
            <select value={form.preferred_language} onChange={e=>setForm(p=>({...p,preferred_language:e.target.value}))} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]">
              {LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
          <button type="submit" disabled={saving} className="w-full py-3 bg-[#1e3a5f] text-white font-semibold rounded-xl hover:bg-[#2d5986] transition-colors disabled:opacity-60 flex items-center justify-center gap-2 text-sm">
            {saving?'Saving...':saved?'Saved!':'Save Changes'}
          </button>
        </form>
      </div>
      <Footer/>
    </div>
  );
}
