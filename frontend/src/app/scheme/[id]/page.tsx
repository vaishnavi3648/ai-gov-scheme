'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import {
  CheckCircle, XCircle, Globe, MessageCircle, Download,
  Eye, Building2, Tag, ChevronDown, ChevronUp, AlertCircle
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ChatWidget from '@/components/chat/ChatWidget';
import { schemesAPI, trackEvent } from '@/lib/api';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'mr', name: 'मराठी' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'gu', name: 'ગુજરાતી' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ' },
];

export default function SchemeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [scheme, setScheme] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'summary' | 'eligibility' | 'apply' | 'chat'>('summary');
  const [selectedLang, setSelectedLang] = useState('en');
  const [translating, setTranslating] = useState(false);
  const [translatedSummary, setTranslatedSummary] = useState('');
  const [showEligibilityForm, setShowEligibilityForm] = useState(false);
  const [eligibilityResult, setEligibilityResult] = useState<any>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityForm, setEligibilityForm] = useState({
    age: '', annual_income: '', state: '', occupation: ''
  });

  useEffect(() => {
    if (!id) return;
    schemesAPI.getById(id as string)
      .then(r => {
        setScheme(r.data);
        trackEvent('scheme_view', { scheme_id: r.data.id }, r.data.id);
      })
      .catch(() => toast.error('Scheme not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleTranslate = async (lang: string) => {
    if (lang === 'en') { setSelectedLang('en'); setTranslatedSummary(''); return; }
    if (!scheme) return;

    const cached = scheme.language_translations?.[lang];
    if (cached) {
      setSelectedLang(lang);
      setTranslatedSummary(typeof cached === 'string' ? cached : cached.summary || '');
      return;
    }

    setTranslating(true);
    try {
      const { data } = await schemesAPI.translate(scheme.id, lang);
      setSelectedLang(lang);
      const t = data.translated;
      setTranslatedSummary(typeof t === 'string' ? t : t?.summary || '');
      toast.success('Translation ready!');
    } catch {
      toast.error('Translation failed');
    } finally {
      setTranslating(false);
    }
  };

  const handleEligibilityCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheme) return;
    setEligibilityLoading(true);
    try {
      const { data } = await schemesAPI.checkEligibility(scheme.id, {
        age: eligibilityForm.age ? parseInt(eligibilityForm.age) : undefined,
        annual_income: eligibilityForm.annual_income ? parseInt(eligibilityForm.annual_income) : undefined,
        state: eligibilityForm.state || undefined,
        occupation: eligibilityForm.occupation || undefined,
      });
      setEligibilityResult(data);
      trackEvent('eligibility_check', {}, scheme.id);
    } catch {
      toast.error('Could not check eligibility');
    } finally {
      setEligibilityLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Loading scheme...</p>
        </div>
      </div>
    </div>
  );

  if (!scheme) return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-400 mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-slate-700">Scheme Not Found</h2>
        </div>
      </div>
    </div>
  );

  const displaySummary = selectedLang !== 'en' && translatedSummary ? translatedSummary : scheme.summary;
  const TABS = [
    { key: 'summary', label: 'Overview' },
    { key: 'eligibility', label: 'Eligibility' },
    { key: 'apply', label: 'How to Apply' },
    { key: 'chat', label: '💬 Ask AI' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#0f1f35] to-[#1e3a5f] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-wrap gap-2 mb-4">
            {scheme.category && (
              <span className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-medium flex items-center gap-1">
                <Tag size={11} /> {scheme.category}
              </span>
            )}
            {scheme.is_featured && <span className="px-3 py-1 bg-[#FF9933]/20 border border-[#FF9933]/30 text-[#fcd34d] rounded-full text-xs font-medium">⭐ Featured</span>}
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl mb-3 leading-tight">{scheme.title}</h1>
          {scheme.ministry && (
            <p className="flex items-center gap-2 text-slate-300 text-sm">
              <Building2 size={15} /> {scheme.ministry}
            </p>
          )}
          <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
            <span className="flex items-center gap-1"><Eye size={13} /> {(scheme.view_count || 0).toLocaleString()} views</span>
            {scheme.ai_processed && <span className="flex items-center gap-1 text-green-400"><CheckCircle size={13} /> AI Processed</span>}
          </div>
        </div>
      </div>

      {/* Language Selector */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-3 overflow-x-auto">
            <Globe size={16} className="text-slate-500 flex-shrink-0" />
            <div className="flex gap-2">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => handleTranslate(lang.code)}
                  disabled={translating}
                  className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedLang === lang.code
                      ? 'bg-[#1e3a5f] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {translating && selectedLang !== lang.code ? lang.name : lang.name}
                </button>
              ))}
            </div>
            {translating && <span className="text-xs text-slate-500 animate-pulse">Translating...</span>}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-2xl border border-slate-200 p-1.5 mb-6">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-[#1e3a5f] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'summary' && (
            <div className="space-y-6">
              {/* Summary card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-display font-semibold text-slate-800 text-lg mb-4">Scheme Overview</h2>
                {displaySummary ? (
                  <div className="markdown-content text-slate-700 text-sm leading-relaxed">
                    <ReactMarkdown>{displaySummary}</ReactMarkdown>
                  </div>
                ) : <p className="text-slate-500 text-sm">No summary available.</p>}
              </div>

              {/* Simple Explanation */}
              {scheme.simple_explanation && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
                  <h2 className="font-display font-semibold text-amber-800 text-lg mb-4">
                    🔍 Simple Explanation
                  </h2>
                  <div className="markdown-content text-amber-900 text-sm leading-relaxed">
                    <ReactMarkdown>{scheme.simple_explanation}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Benefits */}
              {scheme.benefits?.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                  <h2 className="font-display font-semibold text-green-800 text-lg mb-4">✅ Key Benefits</h2>
                  <ul className="space-y-2">
                    {scheme.benefits.map((b: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-green-900">
                        <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'eligibility' && (
            <div className="space-y-6">
              {/* Eligibility Criteria */}
              {scheme.eligibility_criteria?.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <h2 className="font-display font-semibold text-slate-800 text-lg mb-4">Eligibility Criteria</h2>
                  <ul className="space-y-2">
                    {scheme.eligibility_criteria.map((c: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Eligibility Checker Form */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <button
                  onClick={() => setShowEligibilityForm(!showEligibilityForm)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <div>
                    <h2 className="font-display font-semibold text-slate-800 text-lg">🎯 Check Your Eligibility</h2>
                    <p className="text-sm text-slate-500 mt-0.5">Enter your details to check if you qualify</p>
                  </div>
                  {showEligibilityForm ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                </button>

                {showEligibilityForm && (
                  <form onSubmit={handleEligibilityCheck} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { key: 'age', label: 'Age (years)', type: 'number', placeholder: 'e.g. 35' },
                        { key: 'annual_income', label: 'Annual Income (₹)', type: 'number', placeholder: 'e.g. 250000' },
                        { key: 'state', label: 'State', type: 'text', placeholder: 'e.g. Maharashtra' },
                        { key: 'occupation', label: 'Occupation', type: 'text', placeholder: 'e.g. Farmer' },
                      ].map(field => (
                        <div key={field.key}>
                          <label className="block text-xs font-medium text-slate-700 mb-1">{field.label}</label>
                          <input
                            type={field.type}
                            value={eligibilityForm[field.key as keyof typeof eligibilityForm]}
                            onChange={e => setEligibilityForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                            placeholder={field.placeholder}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
                          />
                        </div>
                      ))}
                    </div>
                    <button type="submit" disabled={eligibilityLoading}
                      className="w-full py-2.5 bg-[#1e3a5f] text-white rounded-xl text-sm font-semibold hover:bg-[#2d5986] transition-colors disabled:opacity-60">
                      {eligibilityLoading ? 'Checking...' : 'Check Eligibility'}
                    </button>
                  </form>
                )}

                {/* Result */}
                {eligibilityResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-5 p-4 rounded-xl border ${
                      eligibilityResult.eligible === true
                        ? 'bg-green-50 border-green-200'
                        : eligibilityResult.eligible === false
                        ? 'bg-red-50 border-red-200'
                        : 'bg-amber-50 border-amber-200'
                    }`}
                  >
                    <p className="font-semibold text-sm mb-3">{eligibilityResult.summary}</p>
                    {eligibilityResult.criteria_met?.length > 0 && (
                      <div className="space-y-1 mb-3">
                        {eligibilityResult.criteria_met.map((c: any, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-green-700">
                            <CheckCircle size={13} className="text-green-500" /> {c.detail}
                          </div>
                        ))}
                      </div>
                    )}
                    {eligibilityResult.criteria_not_met?.length > 0 && (
                      <div className="space-y-1">
                        {eligibilityResult.criteria_not_met.map((c: any, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-red-700">
                            <XCircle size={13} className="text-red-500" /> {c.detail}
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'apply' && (
            <div className="space-y-6">
              {scheme.how_to_apply && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <h2 className="font-display font-semibold text-slate-800 text-lg mb-4">📋 How to Apply</h2>
                  <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {scheme.how_to_apply}
                  </div>
                </div>
              )}

              {scheme.documents_required?.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                  <h2 className="font-display font-semibold text-blue-800 text-lg mb-4">📄 Documents Required</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {scheme.documents_required.map((doc: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-blue-900 bg-white/60 rounded-xl px-3 py-2">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center flex-shrink-0">{i + 1}</span>
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {scheme.file_url && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <h2 className="font-display font-semibold text-slate-800 text-lg mb-3">Original Document</h2>
                  <a
                    href={scheme.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-xl text-sm font-medium hover:bg-[#2d5986] transition-colors"
                  >
                    <Download size={16} /> Download Original PDF
                  </a>
                </div>
              )}
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 bg-slate-50">
                <h2 className="font-display font-semibold text-slate-800">Ask AI About This Scheme</h2>
                <p className="text-xs text-slate-500 mt-0.5">Ask anything about eligibility, benefits, how to apply, etc.</p>
              </div>
              <ChatWidget schemeId={scheme.id} schemeTitle={scheme.title} />
            </div>
          )}
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
