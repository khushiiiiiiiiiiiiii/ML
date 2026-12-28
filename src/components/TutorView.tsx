import {
  Send,
  Paperclip,
  Plus,
  X,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { COURSE_UNITS } from '../data/curriculum';
import { GOJO_ASSETS } from '../lib/assets';
import { GojoImage } from './GojoImage';
import type {
  AttachmentPayload,
  ChatMessageItem,
  ChatSessionItem,
  NoteUnitId,
  StudyNote,
} from '../types';

interface TutorViewProps {
  sessions: ChatSessionItem[];
  activeSessionId: string | null;
  messages: ChatMessageItem[];
  notes: StudyNote[];
  initialPrompt: { text: string; unitId: NoteUnitId; noteText?: string } | null;
  onClearInitialPrompt: () => void;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onSendMessage: (payload: {
    question: string;
    unitId: NoteUnitId;
    noteText?: string;
    attachment: AttachmentPayload | null;
  }) => Promise<void>;
  sending: boolean;
  errorMsg: string | null;
  isSignedIn: boolean;
}

const STARTER_PROMPTS: Array<{ label: string; prompt: string; unitId: NoteUnitId }> = [
  {
    label: 'SVM C vs gamma intuition',
    prompt: 'Explain the geometric difference between C and gamma in an RBF SVM with a quick numeric example.',
    unitId: 'unit-1',
  },
  {
    label: 'PR-AUC vs ROC-AUC',
    prompt: 'Why can a model have 0.96 ROC-AUC on a 1% fraud dataset yet perform terribly in production? Compare with PR-AUC and MCC.',
    unitId: 'unit-2',
  },
  {
    label: 'Target encoding leakage',
    prompt: 'Walk me through how to implement smoothed out-of-fold target encoding in Python without any leakage.',
    unitId: 'unit-3',
  },
  {
    label: 'Boruta vs Lasso vs MI',
    prompt: 'Compare Mutual Information, Boruta, and Lasso/ElasticNet for feature selection—when should I pick each?',
    unitId: 'unit-4',
  },
];

export function TutorView({
  sessions,
  activeSessionId,
  messages,
  notes,
  initialPrompt,
  onClearInitialPrompt,
  onSelectSession,
  onNewSession,
  onSendMessage,
  sending,
  errorMsg,
  isSignedIn,
}: TutorViewProps) {
  const [input, setInput] = useState('');
  const [unitId, setUnitId] = useState<NoteUnitId>('general');
  const [selectedNoteId, setSelectedNoteId] = useState<string>('');
  const [contextNoteText, setContextNoteText] = useState<string | undefined>(undefined);
  const [attachment, setAttachment] = useState<AttachmentPayload | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    if (initialPrompt) {
      setUnitId(initialPrompt.unitId);
      setInput(initialPrompt.text);
      setContextNoteText(initialPrompt.noteText);
      onClearInitialPrompt();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (file.type.startsWith('text/') || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
        setInput((prev) =>
          prev
            ? `${prev}\n\n[Attached text from ${file.name}]:\n${result.slice(0, 6000)}`
            : `Explain this note (${file.name}):\n\n${result.slice(0, 6000)}`
        );
      } else {
        setAttachment({
          mimeType: file.type || 'image/png',
          base64Data: result,
          fileName: file.name,
          previewUrl: file.type.startsWith('image/') ? result : undefined,
        });
      }
    };
    if (file.type.startsWith('text/') || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (sending) return;
    const trimmed = input.trim();
    if (!trimmed && !attachment) return;
    const chosenNote = notes.find((n) => n.id === selectedNoteId);
    const noteCtx = chosenNote
      ? `${chosenNote.title}\n${chosenNote.summary}\n${chosenNote.rawText}`
      : contextNoteText;
    const currentAttach = attachment;
    setInput('');
    setAttachment(null);
    setContextNoteText(undefined);
    await onSendMessage({
      question: trimmed || `Explain this uploaded study page (${currentAttach?.fileName || 'file'}) thoroughly.`,
      unitId,
      noteText: noteCtx,
      attachment: currentAttach,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12 animate-soft-reveal">
      {/* Left rail: Saved conversations & context */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="bg-[#0B1224] border border-[#192540] rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-[#162038]">
            <GojoImage
              src={GOJO_ASSETS.mentorAvatar}
              alt="Satoru Gojo"
              className="w-11 h-11 rounded-full object-cover border border-sky-400/50"
            />
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold text-slate-50 truncate">
                Satoru Gojo
              </div>
              <div className="text-[11px] text-sky-300">AI Teaching Companion</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onNewSession}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-sky-400 text-slate-950 font-semibold text-xs hover:bg-sky-300 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Study Chat
          </button>

          <div className="space-y-3 pt-2 border-t border-[#162038]">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1.5">
                Unit Focus
              </label>
              <select
                value={unitId}
                onChange={(e) => setUnitId(e.target.value as NoteUnitId)}
                className="w-full bg-[#060913] border border-[#223154] rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-400"
              >
                <option value="general">All 4 Course Units</option>
                {COURSE_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.number}: {u.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1.5">
                Attach Saved Note Context
              </label>
              <select
                value={selectedNoteId}
                onChange={(e) => setSelectedNoteId(e.target.value)}
                className="w-full bg-[#060913] border border-[#223154] rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-400"
              >
                <option value="">None</option>
                {notes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-[#162038]">
            <div className="text-[11px] font-medium text-slate-400 mb-2">
              Recent Sessions {isSignedIn ? '' : '(Local)'}
            </div>
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500">
                Your saved study chats will appear here.
              </p>
            ) : (
              <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectSession(s.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      s.id === activeSessionId
                        ? 'bg-sky-400/15 text-sky-200'
                        : 'text-slate-300 hover:bg-[#101A30]'
                    }`}
                  >
                    <div className="font-medium truncate flex items-center gap-1.5">
                      <MessageSquare className="w-3 h-3 shrink-0 opacity-70" />
                      <span className="truncate">{s.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <section className="lg:col-span-9 flex flex-col bg-[#0B1224] border border-[#192540] rounded-2xl overflow-hidden min-h-[640px] max-h-[78vh]">
        {/* Header banner */}
        <div className="relative h-24 shrink-0 overflow-hidden border-b border-[#162038]">
          <GojoImage
            src={GOJO_ASSETS.heroVoid}
            alt="Gojo AI Study Room"
            className="w-full h-full object-cover object-[85%_22%] opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1224] via-[#0B1224]/85 to-[#0B1224]/30" />
          <div className="absolute inset-0 flex items-center justify-between px-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-50">
                Ask Gojo Anything
              </h2>
              <p className="text-xs text-slate-300">
                Upload a textbook page, slide, or derivation photo—get step-by-step explanations and exam tips.
              </p>
            </div>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-8">
              <GojoImage
                src={GOJO_ASSETS.mentorAvatar}
                alt="Gojo ready to teach"
                className="w-20 h-20 rounded-2xl object-cover border border-sky-400/50 mb-4"
              />
              <h3 className="font-display text-xl font-semibold text-slate-50 mb-2">
                Relax—we’ll make every formula click.
              </h3>
              <p className="text-sm text-slate-400 mb-6">
                Pick a starter question below, type any doubt from Units 1–4, or attach a page photo/PDF using the paperclip button.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                {STARTER_PROMPTS.map((sp) => (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={() => {
                      setUnitId(sp.unitId);
                      setInput(sp.prompt);
                    }}
                    className="text-left px-3.5 py-3 rounded-xl bg-[#060913] border border-[#1B2846] hover:border-sky-400/50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-medium text-sky-300">{sp.label}</div>
                    <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                      {sp.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <GojoImage
                      src={GOJO_ASSETS.mentorAvatar}
                      alt="Gojo"
                      className="w-8 h-8 rounded-full object-cover shrink-0 mt-1 border border-sky-400/40"
                    />
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      isUser
                        ? 'bg-sky-400 text-slate-950 font-medium'
                        : 'bg-[#060913] border border-[#1B2846] text-slate-200 tutor-prose'
                    }`}
                  >
                    {msg.localAttachmentPreview && (
                      <img
                        src={msg.localAttachmentPreview}
                        alt={msg.attachmentName || 'Uploaded page'}
                        className="max-h-56 rounded-lg mb-2.5 border border-black/20"
                      />
                    )}
                    {msg.attachmentName && !msg.localAttachmentPreview && (
                      <div className="text-[11px] opacity-80 mb-1.5 font-mono">
                        Attached: {msg.attachmentName}
                      </div>
                    )}
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    ) : (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex gap-3 items-center text-sm text-slate-400">
              <GojoImage
                src={GOJO_ASSETS.mentorAvatar}
                alt="Gojo thinking"
                className="w-8 h-8 rounded-full object-cover border border-sky-400/50"
              />
              <div className="inline-flex items-center gap-2 bg-[#060913] border border-[#1B2846] rounded-xl px-4 py-2.5 text-xs text-sky-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Gojo is analyzing your question...
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 px-4 py-3 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[#162038] bg-[#080D1B] space-y-2.5 shrink-0"
        >
          {attachment && (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#0F182F] border border-[#24365C] text-xs text-slate-200 w-fit">
              {attachment.mimeType.startsWith('image/') ? (
                <ImageIcon className="w-4 h-4 text-sky-400" />
              ) : (
                <FileText className="w-4 h-4 text-sky-400" />
              )}
              <span className="max-w-[240px] truncate">{attachment.fileName}</span>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                aria-label="Remove attachment"
                className="text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.txt,.md"
              className="hidden"
              onChange={(e) => {
                handleFileChange(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload textbook page image, PDF, or note"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0F182F] border border-[#223154] text-slate-300 hover:text-sky-300 hover:border-sky-400/60 transition-colors shrink-0 cursor-pointer"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              rows={2}
              placeholder="Ask about any ML topic, paste a proof, or upload a page..."
              className="flex-1 resize-none bg-[#060913] border border-[#223154] rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={sending || (!input.trim() && !attachment)}
              className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-sky-400 text-slate-950 font-semibold text-sm hover:bg-sky-300 transition-colors shrink-0 disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
