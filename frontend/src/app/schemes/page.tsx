'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, SlidersHorizontal } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SchemeCard from '@/components/scheme/SchemeCard';
import { schemesAPI } from '@/lib/api';
import { useSearchParams } from 'next/navigation';

const CATEGORIES = [
  'All', 'Agriculture', 'Health', 'Education', 'Housing',
  'Employment', 'Women & Child', 'Financial Inclusion',
  'Skill Development', 'Senior Citizen', 'SC/ST Welfare'
];

export default function SchemesPage() {
  const searchParams = useSearchParams();
  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const fetchSchemes = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await schemesAPI.list({
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        page,
        limit: 12,
      });
      setSchemes(data.schemes);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch {
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    fetchSchemes();
  }, [fetchSchemes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchSchemes();
  };

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="font-display font-bold text-3xl text-[#1e3a5f] mb-1">Government Schemes</h1>
          <p className="text-slate-600">{total.toLocaleString()} schemes available</p>

          {/* Search */}
          <form onSubmit={handleSearch} className="mt-4 flex gap-3 max-w-2xl">
            <div className="flex-1 relative">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => { setSearch(e.target.value); if (!e.target.value) { setPage(1); } }}
                placeholder="Search by name, ministry, benefit..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent text-sm"
              />
              {search && (
                <button type="button" onClick={() => { setSearch(''); setPage(1); }} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X size={15} className="text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>
            <button type="submit" className="px-5 py-2.5 bg-[#1e3a5f] text-white text-sm font-medium rounded-xl hover:bg-[#2d5986] transition-colors">
              Search
            </button>
            <button type="button" onClick={() => setShowFilters(!showFilters)}
              className="px-3.5 py-2.5 border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors">
              <SlidersHorizontal size={17} />
            </button>
          </form>
        </div>

        {/* Category tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 pb-4 overflow-x-auto scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  category === cat
                    ? 'bg-[#1e3a5f] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="h-72 skeleton rounded-2xl" />
            ))}
          </div>
        ) : schemes.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {schemes.map((scheme, i) => (
                  <motion.div
                    key={scheme.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <SchemeCard scheme={scheme} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition-colors"
                >
                  Previous
                </button>
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                        page === p ? 'bg-[#1e3a5f] text-white' : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search size={28} className="text-slate-400" />
            </div>
            <h3 className="font-display font-semibold text-slate-700 text-xl mb-2">No schemes found</h3>
            <p className="text-slate-500 mb-6">Try different search terms or browse all categories</p>
            <button onClick={() => { setSearch(''); setCategory('All'); setPage(1); }}
              className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-xl text-sm font-medium hover:bg-[#2d5986] transition-colors">
              Clear filters
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
