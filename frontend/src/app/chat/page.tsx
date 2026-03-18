'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ChatWidget from '@/components/chat/ChatWidget';
import { MessageCircle, Zap, Globe } from 'lucide-react';

export default function ChatPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="flex-1 max-w-4xl mx-auto px-4 py-10 w-full">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-[#1e3a5f] to-[#2d5986] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <MessageCircle size={26} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-3xl text-[#1e3a5f]">AI Government Scheme Assistant</h1>
          <p className="text-slate-600 mt-2 max-w-xl mx-auto">
            Ask anything about any Indian government scheme. Our AI explains in simple language.
          </p>
          <div className="flex justify-center gap-4 mt-4">
            {[
              { icon: Zap, label: 'Instant answers', color: 'text-amber-500' },
              { icon: Globe, label: '10 languages', color: 'text-green-500' },
              { icon: MessageCircle, label: '24/7 available', color: 'text-blue-500' },
            ].map(f => (
              <div key={f.label} className="flex items-center gap-1.5 text-xs text-slate-600">
                <f.icon size={14} className={f.color} />
                {f.label}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <ChatWidget />
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { q: 'What is PM-KISAN and how much money do farmers get?', cat: 'Agriculture' },
            { q: 'How can I get free health insurance under Ayushman Bharat?', cat: 'Health' },
            { q: 'What schemes are available for girl child education?', cat: 'Education' },
          ].map(s => (
            <div key={s.q} className="bg-white rounded-xl border border-slate-200 p-4 text-sm">
              <p className="text-xs text-[#FF9933] font-medium mb-1">{s.cat}</p>
              <p className="text-slate-700 leading-relaxed">{s.q}</p>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
