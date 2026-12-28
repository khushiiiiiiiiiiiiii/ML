import { X, Send, Loader2, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { GOJO_ASSETS } from '../lib/assets';
import { GojoImage } from './GojoImage';

interface FloatingGojoDrawerProps {
  onOpenFullTutor: () => void;
}

interface QuickMsg {
  role: 'user' | 'assistant';
  content: string;
}

export function FloatingGojoDrawer({ onOpenFullTutor }: FloatingGojoDrawerProps) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<QuickMsg[]>([]);
  const [loading, setLoading] = useState(false);

  const sendQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    setQuestion('');
    const nextHistory: QuickMsg[] = [...messages, { role: 'user', content: q }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const resp = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          history: nextHistory.slice(-6),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Error reaching tutor.');
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err instanceof Error ? err.message : 'Unable to reach AI tutor right now.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask Gojo AI Tutor"
          className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pr-4 pl-1.5 py-1.5 rounded-full bg-[#0D162B] border border-sky-400/50 shadow-lg hover:border-sky-300 transition-colors cursor-pointer"
        >
          <GojoImage
            src={GOJO_ASSETS.mentorAvatar}
            alt="Gojo AI Companion"
            className="w-10 h-10 rounded-full object-cover"
          />
          <span className="text-xs font-medium text-slate-100 whitespace-nowrap">
            Ask Gojo
          </span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm bg-[#0B1224] border border-[#24365C] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[520px]">
          <div className="flex items-center justify-between px-4 py-3 bg-[#080D1A] border-b border-[#192540]">
            <div className="flex items-center gap-2.5">
              <GojoImage
                src={GOJO_ASSETS.mentorAvatar}
                alt="Gojo"
                className="w-8 h-8 rounded-full object-cover border border-sky-400/50"
              />
              <div>
                <div className="text-xs font-semibold text-slate-50">Satoru Gojo</div>
                <div className="text-[11px] text-sky-300">Quick Doubt Tutor</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenFullTutor();
                }}
                title="Open full tutor studio"
                className="p-1.5 text-slate-400 hover:text-sky-300 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close drawer"
                className="p-1.5 text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[240px]">
            {messages.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                Stuck on a formula, code bug, or quiz question? Ask right here—or expand to full
                studio to upload pages and PDFs.
              </p>
            ) : (
              messages.map((m, i) => (
                <div
                  key={i}
                  className={`text-xs rounded-xl px-3 py-2.5 ${
                    m.role === 'user'
                      ? 'bg-sky-400 text-slate-950 ml-6 font-medium'
                      : 'bg-[#060913] border border-[#1B2846] text-slate-200 mr-4 tutor-prose'
                  }`}
                >
                  {m.role === 'user' ? m.content : <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>}
                </div>
              ))
            )}
            {loading && (
              <div className="inline-flex items-center gap-2 text-xs text-sky-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Thinking...
              </div>
            )}
          </div>

          <form onSubmit={sendQuick} className="p-3 border-t border-[#192540] flex gap-2 bg-[#080D1A]">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a quick question..."
              className="flex-1 bg-[#060913] border border-[#223154] rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="px-3 py-2 rounded-lg bg-sky-400 text-slate-950 hover:bg-sky-300 disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
