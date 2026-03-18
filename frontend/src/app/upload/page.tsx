'use client';
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { schemesAPI } from '@/lib/api';
import { useAuthStore } from '@/hooks/useAuth';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const CATEGORIES = [
  'Agriculture', 'Health', 'Education', 'Housing', 'Employment',
  'Women & Child', 'Financial Inclusion', 'Skill Development',
  'Senior Citizen', 'SC/ST Welfare', 'Disability', 'Other'
];

export default function UploadPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [uploadMode, setUploadMode] = useState<'file' | 'text'>('file');
  const [file, setFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Other');
  const [ministry, setMinistry] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const f = acceptedFiles[0];
    if (f) {
      if (f.size > 10 * 1024 * 1024) { toast.error('File too large. Max 10MB'); return; }
      setFile(f);
      if (!title) setTitle(f.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
    }
  }, [title]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('Please enter a scheme title'); return; }
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('category', category);
      fd.append('ministry', ministry);

      let data;
      if (uploadMode === 'file') {
        if (!file) { setError('Please select a file'); setLoading(false); return; }
        fd.append('file', file);
        const res = await schemesAPI.upload(fd);
        data = res.data;
      } else {
        if (textInput.trim().length < 50) { setError('Please enter at least 50 characters of scheme text'); setLoading(false); return; }
        fd.append('text', textInput);
        const res = await schemesAPI.uploadText(fd);
        data = res.data;
      }
      setResult(data.scheme);
      toast.success('Scheme processed successfully!');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Upload size={28} className="text-amber-600" />
            </div>
            <h2 className="font-display font-bold text-2xl text-slate-800 mb-2">Sign in to Upload</h2>
            <p className="text-slate-600 mb-6">Create a free account to upload and analyze government schemes with AI.</p>
            <div className="flex gap-3 justify-center">
              <Link href="/auth/login" className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">Sign In</Link>
              <Link href="/auth/register" className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-xl text-sm font-medium hover:bg-[#2d5986] transition-colors">Create Account</Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 max-w-3xl mx-auto px-4 py-10 w-full">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-slate-200 p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-500" />
            </div>
            <h2 className="font-display font-bold text-2xl text-slate-800 mb-2">Scheme Processed!</h2>
            <p className="text-slate-600 mb-6">Your scheme has been analyzed by AI successfully.</p>

            <div className="bg-slate-50 rounded-2xl p-5 text-left mb-6 space-y-3">
              <h3 className="font-semibold text-slate-800">{result.title}</h3>
              {result.summary && <p className="text-sm text-slate-600 leading-relaxed">{result.summary.slice(0, 200)}...</p>}
              <div className="flex gap-2 flex-wrap">
                {result.category && <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">{result.category}</span>}
                {result.eligibility_criteria?.length > 0 && (
                  <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs rounded-full">{result.eligibility_criteria.length} eligibility criteria</span>
                )}
                {result.benefits?.length > 0 && (
                  <span className="px-2.5 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">{result.benefits.length} benefits found</span>
                )}
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <Link href={`/scheme/${result.slug || result.id}`}
                className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-xl text-sm font-medium hover:bg-[#2d5986] transition-colors">
                View Scheme
              </Link>
              <button onClick={() => { setResult(null); setFile(null); setTitle(''); setTextInput(''); }}
                className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
                Upload Another
              </button>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-10 w-full">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl text-[#1e3a5f]">Upload Government Scheme</h1>
          <p className="text-slate-600 mt-1">AI will automatically summarize, explain, and extract key information</p>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-1 bg-white rounded-2xl border border-slate-200 p-1.5 mb-6">
          {[
            { key: 'file', label: '📄 Upload PDF/TXT', icon: Upload },
            { key: 'text', label: '✏️ Paste Text', icon: FileText },
          ].map(m => (
            <button key={m.key} onClick={() => setUploadMode(m.key as any)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                uploadMode === m.key ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
              }`}>
              {m.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Scheme Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="e.g. PM-KISAN Samman Nidhi Scheme"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
            />
          </div>

          {/* Category & Ministry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Ministry (optional)</label>
              <input
                type="text"
                value={ministry}
                onChange={e => setMinistry(e.target.value)}
                placeholder="e.g. Ministry of Agriculture"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              />
            </div>
          </div>

          {/* File upload or text input */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            {uploadMode === 'file' ? (
              <>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Upload Document *</label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                    isDragActive ? 'border-[#1e3a5f] bg-[#1e3a5f]/5' : 'border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                  }`}
                >
                  <input {...getInputProps()} />
                  {file ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText size={24} className="text-[#1e3a5f]" />
                      <div className="text-left">
                        <p className="font-medium text-slate-700 text-sm">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button type="button" onClick={e => { e.stopPropagation(); setFile(null); }}
                        className="ml-2 p-1.5 hover:bg-red-100 rounded-lg transition-colors">
                        <X size={15} className="text-red-500" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload size={32} className="mx-auto mb-3 text-slate-400" />
                      <p className="font-medium text-slate-600 text-sm">
                        {isDragActive ? 'Drop the file here' : 'Drop PDF or TXT file here'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">or click to browse · Max 10MB</p>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Paste Scheme Text *</label>
                <textarea
                  value={textInput}
                  onChange={e => setTextInput(e.target.value)}
                  rows={10}
                  placeholder="Paste the full text of the government scheme here... (minimum 50 characters)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] resize-none"
                />
                <p className="text-xs text-slate-400 mt-1">{textInput.length} characters</p>
              </>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-[#1e3a5f] to-[#2d5986] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing with AI... This may take 30-60 seconds</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Process with AI</span>
              </>
            )}
          </button>
        </form>

        {/* Info boxes */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: '🤖', title: 'AI Summary', desc: 'Auto-generated clear summary' },
            { icon: '🎯', title: 'Eligibility', desc: 'Extracted criteria & conditions' },
            { icon: '🌍', title: 'Translate', desc: '10 Indian languages available' },
          ].map(info => (
            <div key={info.title} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <div className="text-2xl mb-1">{info.icon}</div>
              <p className="font-semibold text-sm text-slate-700">{info.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{info.desc}</p>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
