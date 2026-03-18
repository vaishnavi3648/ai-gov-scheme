import Link from 'next/link';
import { Github, Twitter, Mail, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0f1f35] text-slate-400 mt-auto">
      <div className="h-1 india-bar" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF9933] to-[#f07010] flex items-center justify-center">
                <span className="text-white font-bold text-sm">AI</span>
              </div>
              <div>
                <p className="font-display font-bold text-white text-base">AI Gov Scheme Explainer</p>
                <p className="text-xs text-slate-500">सरकारी योजना सहायक</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed max-w-sm">
              Making Indian government schemes accessible to every citizen through AI-powered explanations in multiple languages.
            </p>
            <div className="flex gap-3 mt-4">
              {[
                { icon: Github, href: 'https://github.com' },
                { icon: Twitter, href: 'https://twitter.com' },
                { icon: Mail, href: 'mailto:info@govscheme.ai' },
              ].map(({ icon: Icon, href }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Schemes</h4>
            <ul className="space-y-2 text-sm">
              {['Agriculture', 'Health', 'Education', 'Housing', 'Employment'].map(cat => (
                <li key={cat}>
                  <Link href={`/schemes?category=${cat}`} className="hover:text-white transition-colors">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Upload Scheme', href: '/upload' },
                { label: 'AI Chat', href: '/chat' },
                { label: 'Eligibility Check', href: '/schemes' },
                { label: 'Languages', href: '/schemes' },
                { label: 'API Docs', href: '/api/docs' },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © 2024 AI Government Scheme Explainer. Built with{' '}
            <Heart size={12} className="inline text-red-400" /> for Indian citizens.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              API Operational
            </span>
            <span className="text-slate-600">|</span>
            <span>Not affiliated with Government of India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
