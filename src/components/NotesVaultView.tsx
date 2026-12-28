import {
  Upload,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trash2,
  MessageSquare,
  HelpCircle,
  Layers,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { COURSE_UNITS } from '../data/curriculum';
import { GOJO_ASSETS } from '../lib/assets';
import { GojoImage } from './GojoImage';
import { MathBlock } from './MathBlock';
import type { AttachmentPayload, NoteUnitId, StudyNote } from '../types';

interface NotesVaultViewProps {
  notes: StudyNote[];
  analyzing: boolean;
  errorMsg: string | null;
  onAnalyzeAndSave: (payload: {
    title: string;
    rawText: string;
    sourceType: StudyNote['sourceType'];
    attachment: AttachmentPayload | null;
  }) => Promise<void>;
  onDeleteNote: (noteId: string) => void;
  onAskGojoAboutNote: (note: StudyNote) => void;
  onQuizFromNote: (note: StudyNote) => void;
  onMakeFlashcardsFromNote: (note: StudyNote) => void;
  isSignedIn: boolean;
}

export function NotesVaultView({
  notes,
  analyzing,
  errorMsg,
  onAnalyzeAndSave,
  onDeleteNote,
  onAskGojoAboutNote,
  onQuizFromNote,
  onMakeFlashcardsFromNote,
  isSignedIn,
}: NotesVaultViewProps) {
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [attachment, setAttachment] = useState<AttachmentPayload | null>(null);
  const [sourceType, setSourceType] = useState<StudyNote['sourceType']>('text');
  const [selectedNote, setSelectedNote] = useState<StudyNote | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      return;
    }
    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
    if (!title.trim()) setTitle(baseName);

    const reader = new FileReader();
    const isText =
      file.type.startsWith('text/') ||
      file.name.endsWith('.md') ||
      file.name.endsWith('.txt');

    if (isText) {
      setSourceType(file.name.endsWith('.md') ? 'markdown' : 'text');
      setAttachment(null);
      reader.onload = () => {
        setRawText(String(reader.result || '').slice(0, 12000));
      };
      reader.readAsText(file);
    } else {
      const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
      setSourceType(isPdf ? 'pdf' : 'image');
      reader.onload = () => {
        const result = String(reader.result || '');
        setAttachment({
          mimeType: file.type || (isPdf ? 'application/pdf' : 'image/png'),
          base64Data: result,
          fileName: file.name,
          previewUrl: isPdf ? undefined : result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (analyzing) return;
    if (!rawText.trim() && !attachment) return;
    await onAnalyzeAndSave({
      title: title.trim() || attachment?.fileName || 'Study Note',
      rawText: rawText.trim(),
      sourceType,
      attachment,
    });
    setTitle('');
    setRawText('');
    setAttachment(null);
    setSourceType('text');
  };

  const unitLabel = (id: NoteUnitId) => {
    const found = COURSE_UNITS.find((u) => u.id === id);
    return found ? `Unit ${found.number}: ${found.title}` : 'General ML';
  };

  return (
    <div className="space-y-8 pb-16 animate-soft-reveal">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#192540] bg-[#0B1224] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
        <GojoImage
          src={GOJO_ASSETS.mentorAvatar}
          alt="Gojo notes analyzer"
          className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-sky-400/50"
        />
        <div className="flex-1">
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-slate-50 mb-1.5">
            Notes & Page Upload Vault
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Upload textbook page photos, handwritten derivations, PDFs, or Markdown notes. Gojo
            reads every line, extracts equations and exam traps, maps them to the right course unit,
            and saves everything {isSignedIn ? 'to your cloud account.' : 'locally (sign in to sync across devices).'}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload & Paste Panel */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-[#0B1224] border border-[#192540] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-slate-50">
            Add a Study Page or Note
          </h2>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Note Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Week 2 — PR-AUC & MCC Lecture Notes"
              className="w-full bg-[#060913] border border-[#223154] rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          {/* Drag & drop area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileRef.current?.click()}
            className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              dragOver
                ? 'border-sky-400 bg-sky-400/10'
                : 'border-[#2A3B62] bg-[#060913] hover:border-sky-400/60'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*,.pdf,.txt,.md"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            {attachment ? (
              <div className="space-y-2">
                {attachment.previewUrl ? (
                  <img
                    src={attachment.previewUrl}
                    alt={attachment.fileName}
                    className="max-h-36 mx-auto rounded-lg border border-[#1B2846]"
                  />
                ) : (
                  <FileText className="w-8 h-8 text-sky-400 mx-auto" />
                )}
                <div className="flex items-center justify-center gap-2 text-xs text-slate-200">
                  <span className="truncate max-w-[200px]">{attachment.fileName}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAttachment(null);
                    }}
                    className="text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Upload className="w-6 h-6 text-sky-400 mx-auto mb-2" />
                <p className="text-xs text-slate-200 font-medium">
                  Drop page image, PDF, TXT, or Markdown here
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  or click to browse · max 10 MB
                </p>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              Or Paste Raw Notes / Text
            </label>
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste lecture notes, textbook excerpts, or formulas..."
              className="w-full bg-[#060913] border border-[#223154] rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 resize-y"
            />
          </div>

          {errorMsg && (
            <div className="rounded-lg bg-rose-950/40 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={analyzing || (!rawText.trim() && !attachment)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-400 text-slate-950 font-semibold text-sm hover:bg-sky-300 transition-colors disabled:opacity-40 cursor-pointer"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing with Gojo...
              </>
            ) : (
              'Analyze & Save Note'
            )}
          </button>
        </form>

        {/* Saved Notes Library */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-50">
              Saved Study Library ({notes.length})
            </h2>
          </div>

          {notes.length === 0 ? (
            <div className="bg-[#0B1224] border border-[#192540] rounded-2xl p-10 text-center">
              <GojoImage
                src={GOJO_ASSETS.unit4}
                alt="Empty study library"
                className="w-36 h-24 rounded-xl object-cover mx-auto mb-4 opacity-85"
              />
              <h3 className="font-display text-base font-semibold text-slate-100 mb-1">
                No uploaded pages yet
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Upload your first lecture photo, PDF, or text note on the left—Gojo will summarize
                it and pull out formulas and exam traps automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notes.map((note) => {
                const expanded = selectedNote?.id === note.id;
                return (
                  <article
                    key={note.id}
                    className="bg-[#0B1224] border border-[#192540] rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
                          {note.sourceType === 'image' ? (
                            <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-sky-400" />
                          )}
                          <span>{unitLabel(note.unitId)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{note.fileName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedNote(expanded ? null : note)}
                          className="text-left font-display text-base font-semibold text-slate-50 hover:text-sky-300 transition-colors cursor-pointer"
                        >
                          {note.title}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label={`Delete ${note.title}`}
                        className="text-slate-500 hover:text-rose-400 p-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">{note.summary}</p>

                    {(expanded || note.formulas.length > 0) && note.formulas.length > 0 && (
                      <div className="bg-[#060913] border border-[#162038] rounded-lg p-3 space-y-2">
                        <div className="text-[11px] font-medium text-sky-300">Extracted Formulas</div>
                        {note.formulas.slice(0, expanded ? 12 : 2).map((f, i) => (
                          <div key={i} className="overflow-x-auto">
                            <MathBlock latex={f} />
                          </div>
                        ))}
                      </div>
                    )}

                    {expanded && note.keyPoints.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <div className="text-[11px] font-medium text-slate-300">Key Takeaways</div>
                        <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                          {note.keyPoints.map((kp, i) => (
                            <li key={i}>{kp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {expanded && note.examTraps.length > 0 && (
                      <div className="bg-[#18131E] border border-[#3B2642] rounded-lg p-3 space-y-1">
                        <div className="text-[11px] font-semibold text-amber-300">Exam Traps</div>
                        <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                          {note.examTraps.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#162038]">
                      <button
                        type="button"
                        onClick={() => onAskGojoAboutNote(note)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Ask Gojo
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuizFromNote(note)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        Generate Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() => onMakeFlashcardsFromNote(note)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Make Flashcards
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedNote(expanded ? null : note)}
                        className="ml-auto text-xs text-slate-500 hover:text-slate-200 cursor-pointer"
                      >
                        {expanded ? 'Collapse' : 'View Full Breakdown'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
