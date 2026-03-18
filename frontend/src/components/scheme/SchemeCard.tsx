'use client';
import Link from 'next/link';
import { Eye, CheckCircle, Tag, Building2 } from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  Agriculture: 'bg-green-100 text-green-700',
  Health: 'bg-red-100 text-red-700',
  Education: 'bg-blue-100 text-blue-700',
  Housing: 'bg-amber-100 text-amber-700',
  Employment: 'bg-purple-100 text-purple-700',
  'Women & Child': 'bg-pink-100 text-pink-700',
  'Financial Inclusion': 'bg-teal-100 text-teal-700',
  'Skill Development': 'bg-orange-100 text-orange-700',
  'Senior Citizen': 'bg-indigo-100 text-indigo-700',
  'SC/ST Welfare': 'bg-rose-100 text-rose-700',
  Other: 'bg-slate-100 text-slate-700',
};

interface SchemeCardProps {
  scheme: {
    id: string;
    title: string;
    slug: string;
    summary?: string;
    category?: string;
    ministry?: string;
    is_featured?: boolean;
    view_count?: number;
    benefits?: string[];
    tags?: string[];
  };
}

export default function SchemeCard({ scheme }: SchemeCardProps) {
  const colorClass = CATEGORY_COLORS[scheme.category || ''] || CATEGORY_COLORS['Other'];

  return (
    <Link href={`/scheme/${scheme.slug || scheme.id}`} className="block group">
      <div className="h-full bg-white rounded-2xl border border-slate-200 overflow-hidden scheme-card hover:border-[#1e3a5f]/30 transition-all duration-200">
        {/* Top color bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1e3a5f] to-[#2d5986]" />

        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex flex-wrap gap-1.5">
              {scheme.category && (
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
                  <Tag size={10} />
                  {scheme.category}
                </span>
              )}
              {scheme.is_featured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                  ⭐ Featured
                </span>
              )}
            </div>
            {scheme.view_count !== undefined && (
              <span className="flex items-center gap-1 text-xs text-slate-400 whitespace-nowrap">
                <Eye size={12} />
                {(scheme.view_count || 0).toLocaleString()}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="font-display font-semibold text-slate-800 text-base leading-snug mb-2 group-hover:text-[#1e3a5f] transition-colors line-clamp-2">
            {scheme.title}
          </h3>

          {/* Ministry */}
          {scheme.ministry && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
              <Building2 size={12} />
              <span className="truncate">{scheme.ministry}</span>
            </div>
          )}

          {/* Summary */}
          {scheme.summary && (
            <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
              {scheme.summary}
            </p>
          )}

          {/* Benefits preview */}
          {scheme.benefits && scheme.benefits.length > 0 && (
            <div className="space-y-1 mb-4">
              {scheme.benefits.slice(0, 2).map((b, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle size={12} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-1">{b}</span>
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {scheme.tags?.slice(0, 2).map(tag => (
                <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded-full">
                  {tag}
                </span>
              ))}
            </div>
            <span className="text-xs font-medium text-[#1e3a5f] group-hover:underline">
              Read more →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
