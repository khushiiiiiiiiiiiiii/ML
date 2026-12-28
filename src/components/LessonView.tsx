import {
  Check,
  Copy,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  HelpCircle,
  AlertTriangle,
} from 'lucide-react';
import { useState } from 'react';
import { ALL_TOPICS, COURSE_UNITS } from '../data/curriculum';
import { GOJO_ASSETS } from '../lib/assets';
import { GojoImage } from './GojoImage';
import { MathBlock } from './MathBlock';
import { InteractiveLab } from './InteractiveLabs';
import type { UnitId } from '../types';

interface LessonViewProps {
  selectedTopicId: string;
  progress: Record<string, boolean>;
  onSelectTopic: (topicId: string) => void;
  onToggleTopic: (unitId: UnitId, topicId: string) => void;
  onAskGojo: (prompt: string, unitId: UnitId) => void;
  onQuizTopic: (unitId: UnitId, topicTitle: string) => void;
}

export function LessonView({
  selectedTopicId,
  progress,
  onSelectTopic,
  onToggleTopic,
  onAskGojo,
  onQuizTopic,
}: LessonViewProps) {
  const [copied, setCopied] = useState(false);

  const topicIdx = Math.max(
    0,
    ALL_TOPICS.findIndex((t) => t.id === selectedTopicId)
  );
  const topic = ALL_TOPICS[topicIdx];
  const unit = COURSE_UNITS.find((u) => u.id === topic.unitId)!;
  const isCompleted = Boolean(progress[topic.id]);
  const prevTopic = topicIdx > 0 ? ALL_TOPICS[topicIdx - 1] : null;
  const nextTopic = topicIdx < ALL_TOPICS.length - 1 ? ALL_TOPICS[topicIdx + 1] : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(topic.codeSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 animate-soft-reveal">
      {/* Left Sidebar: Complete Check-Off Syllabus */}
      <aside className="lg:col-span-3 space-y-5">
        <div className="bg-[#0B1224] border border-[#192540] rounded-xl p-4 lg:sticky lg:top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto">
          <div className="flex items-center gap-3 pb-3 mb-3 border-b border-[#162038]">
            <GojoImage
              src={GOJO_ASSETS.mentorAvatar}
              alt="Gojo mentor"
              className="w-9 h-9 rounded-full object-cover border border-sky-400/40"
            />
            <div>
              <div className="text-xs font-semibold text-slate-100">Syllabus Tracker</div>
              <div className="text-[11px] text-slate-400 tabular-nums">
                {Object.values(progress).filter(Boolean).length}/{ALL_TOPICS.length} completed
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {COURSE_UNITS.map((u) => (
              <div key={u.id}>
                <div className="text-[11px] font-semibold text-sky-300 mb-1.5 px-1">
                  Unit {u.number}: {u.title}
                </div>
                <ul className="space-y-1">
                  {u.topics.map((t) => {
                    const active = t.id === topic.id;
                    const done = Boolean(progress[t.id]);
                    return (
                      <li key={t.id} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleTopic(u.id, t.id)}
                          aria-label={`Toggle ${t.shortTitle}`}
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                            done
                              ? 'bg-sky-400 border-sky-400 text-slate-950'
                              : 'bg-[#060913] border-[#33466E] hover:border-sky-400'
                          }`}
                        >
                          {done && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectTopic(t.id)}
                          className={`flex-1 text-left text-xs px-2 py-1.5 rounded-lg transition-colors truncate cursor-pointer ${
                            active
                              ? 'bg-sky-400/15 text-sky-200 font-medium'
                              : done
                              ? 'text-slate-400 hover:text-slate-200 hover:bg-[#101A30]'
                              : 'text-slate-300 hover:text-slate-50 hover:bg-[#101A30]'
                          }`}
                        >
                          {t.shortTitle}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Lesson Content */}
      <article className="lg:col-span-9 space-y-8 min-w-0">
        {/* Lesson Hero Artwork */}
        <div className="relative rounded-2xl overflow-hidden border border-[#192540] bg-[#0B1224]">
          <div className="relative h-52 md:h-60 overflow-hidden">
            <GojoImage
              src={unit.image}
              alt={topic.title}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1224] via-[#0B1224]/60 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6">
              <div className="text-xs text-sky-300 font-medium mb-1">
                Unit {unit.number} · {unit.hours} hrs · Lesson {topic.order} · ~{topic.durationMin} min
              </div>
              <h1 className="font-display text-2xl md:text-3xl font-semibold text-slate-50 leading-tight max-w-3xl">
                {topic.title}
              </h1>
            </div>
          </div>

          <div className="p-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#162038]">
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {topic.summary}
            </p>
            <button
              type="button"
              onClick={() => onToggleTopic(unit.id, topic.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-500/15 border border-emerald-400/50 text-emerald-300'
                  : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
              }`}
            >
              <Check className="w-4 h-4" />
              {isCompleted ? 'Completed' : 'Mark Complete'}
            </button>
          </div>
        </div>

        {/* Gojo Satoru Mentor Tip */}
        <section className="bg-[#0C152B] border border-[#22345B] rounded-xl p-5 flex items-start gap-4">
          <GojoImage
            src={GOJO_ASSETS.mentorAvatar}
            alt="Gojo mentor tip"
            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-sky-400/40"
          />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-sky-300 mb-1">Gojo’s Takeaway</div>
            <p className="text-sm text-slate-200 leading-relaxed">{topic.gojoTip}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              <button
                type="button"
                onClick={() =>
                  onAskGojo(
                    `Explain "${topic.title}" step by step with a concrete numeric example and one tricky exam question.`,
                    unit.id
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Walk me through this
              </button>
              <button
                type="button"
                onClick={() => onQuizTopic(unit.id, topic.title)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Quiz this topic
              </button>
            </div>
          </div>
        </section>

        {/* Intuition */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-slate-50">
            Core Intuition
          </h2>
          <div className="space-y-3 text-[15px] text-slate-300 leading-relaxed max-w-3xl">
            {topic.intuition.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </section>

        {/* Interactive Lab */}
        {topic.labType && (
          <section className="space-y-3">
            <InteractiveLab labType={topic.labType} />
          </section>
        )}

        {/* Key Concepts */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-50">
            Key Concepts
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topic.keyConcepts.map((kc) => (
              <div
                key={kc.name}
                className="bg-[#0B1224] border border-[#192540] rounded-xl p-5"
              >
                <h3 className="font-display text-sm font-semibold text-slate-50 mb-1.5">
                  {kc.name}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{kc.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Mathematical Formulas (KaTeX) */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-50">
            Core Equations
          </h2>
          <div className="space-y-3">
            {topic.formulas.map((f) => (
              <div
                key={f.label}
                className="bg-[#0B1224] border border-[#192540] rounded-xl p-5"
              >
                <div className="text-xs font-medium text-sky-300 mb-2">{f.label}</div>
                <div className="bg-[#060913] border border-[#162038] rounded-lg px-4 py-3 overflow-x-auto">
                  <MathBlock latex={f.latex} display />
                </div>
                <p className="text-xs text-slate-400 mt-2.5">{f.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison Table */}
        {topic.comparison && (
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-50">
              Side-by-Side Comparison
            </h2>
            <div className="overflow-x-auto bg-[#0B1224] border border-[#192540] rounded-xl">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#192540] text-xs text-slate-400">
                    {topic.comparison.headers.map((h) => (
                      <th key={h} className="px-5 py-3 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#162038]">
                  {topic.comparison.rows.map((row) => (
                    <tr key={row.feature} className="hover:bg-[#0F182F]/60">
                      <td className="px-5 py-3 font-medium text-slate-100 whitespace-nowrap">
                        {row.feature}
                      </td>
                      {row.values.map((val, idx) => (
                        <td key={idx} className="px-5 py-3 text-slate-300">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Code Implementation */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-slate-50">
              {topic.codeTitle}
            </h2>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101A30] border border-[#223154] text-xs text-slate-200 hover:border-sky-400/60 transition-colors cursor-pointer"
            >
              {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="bg-[#060913] border border-[#192540] rounded-xl p-5 overflow-x-auto text-[13px] leading-relaxed text-slate-200 font-mono">
            <code>{topic.codeSnippet}</code>
          </pre>
        </section>

        {/* Common Exam Traps */}
        <section className="bg-[#18131E] border border-[#3B2642] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-300 font-display text-sm font-semibold">
            <AlertTriangle className="w-4 h-4" />
            Common Exam & Engineering Traps
          </div>
          <ul className="space-y-2 text-sm text-slate-300">
            {topic.examTraps.map((trap, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-amber-300 font-mono text-xs mt-1">{idx + 1}.</span>
                <span>{trap}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Prev / Next Footer */}
        <div className="flex items-center justify-between gap-4 pt-6 border-t border-[#192540]">
          {prevTopic ? (
            <button
              type="button"
              onClick={() => onSelectTopic(prevTopic.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1224] border border-[#1B2846] text-sm text-slate-200 hover:border-sky-400/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{prevTopic.shortTitle}</span>
              <span className="sm:hidden">Prev</span>
            </button>
          ) : (
            <div />
          )}

          {nextTopic && (
            <button
              type="button"
              onClick={() => onSelectTopic(nextTopic.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-400 text-slate-950 font-semibold text-sm hover:bg-sky-300 transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">Next: {nextTopic.shortTitle}</span>
              <span className="sm:hidden">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
