import {
  ArrowRight,
  Check,
  BookOpen,
  MessageSquare,
  Upload,
  HelpCircle,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  COURSE_UNITS,
  TOTAL_COURSE_HOURS,
  TOTAL_TOPIC_COUNT,
} from '../data/curriculum';
import { GOJO_ASSETS } from '../lib/assets';
import { GojoImage } from './GojoImage';
import type { NavTab, UnitId } from '../types';

interface HomeViewProps {
  progress: Record<string, boolean>;
  notesCount: number;
  quizCount: number;
  focusMinutes: number;
  onToggleTopic: (unitId: UnitId, topicId: string) => void;
  onOpenTopic: (topicId: string) => void;
  onNavigate: (tab: NavTab) => void;
  onAddFocusMinutes: (mins: number) => void;
  onAskGojoWithPrompt: (prompt: string, unitId: UnitId) => void;
  isSignedIn: boolean;
}

export function HomeView({
  progress,
  notesCount,
  quizCount,
  focusMinutes,
  onToggleTopic,
  onOpenTopic,
  onNavigate,
  onAddFocusMinutes,
  onAskGojoWithPrompt,
  isSignedIn,
}: HomeViewProps) {
  const completedCount = Object.values(progress).filter(Boolean).length;
  const pctComplete = TOTAL_TOPIC_COUNT > 0 ? Math.round((completedCount / TOTAL_TOPIC_COUNT) * 100) : 0;

  // Compact Pomodoro Focus Timer (25 min default)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onAddFocusMinutes(25);
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, onAddFocusMinutes]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const firstUnfinishedTopic =
    COURSE_UNITS.flatMap((u) => u.topics).find((t) => !progress[t.id]) ??
    COURSE_UNITS[0].topics[0];

  return (
    <div className="space-y-12 pb-16 animate-soft-reveal">
      {/* Hero Banner with Gojo Satoru artwork */}
      <section className="relative overflow-hidden rounded-2xl border border-[#1B2846] bg-[#070C18] min-h-[430px] flex items-center">
        <GojoImage
          src={GOJO_ASSETS.heroVoid}
          alt="Satoru Gojo surrounded by glowing mathematical decision boundaries and infinity grids"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060913] via-[#060913]/85 to-[#060913]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/80 via-transparent to-transparent" />

        <div className="relative z-10 max-w-2xl px-7 py-12 md:px-12 md:py-16">
          <div className="flex items-center gap-3 mb-5">
            <GojoImage
              src={GOJO_ASSETS.mentorAvatar}
              alt="Gojo mentor portrait"
              className="w-10 h-10 rounded-full object-cover border border-sky-400/50"
            />
            <span className="text-xs font-medium text-sky-300 tracking-wide">
              Advanced Machine Learning · 4 Units · {TOTAL_COURSE_HOURS} Hours
            </span>
          </div>

          <h1
            className="font-display font-semibold text-slate-50 leading-[1.08] tracking-tight mb-4"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
          >
            Master Every Boundary Without Limits
          </h1>

          <p className="text-[15px] md:text-base text-slate-300 leading-relaxed max-w-xl mb-8">
            Complete interactive lessons across SVMs, Ensembles, Tuning, Feature Engineering,
            Time-Series, and Dashboards. Upload your lecture pages, study with Gojo as your AI
            companion, and drill exam-grade practice questions.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenTopic(firstUnfinishedTopic.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-400 text-slate-950 font-semibold text-sm hover:bg-sky-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              {completedCount === 0 ? 'Start Unit 1' : `Continue: ${firstUnfinishedTopic.shortTitle}`}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tutor')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D162B]/90 border border-[#26385E] text-slate-100 font-medium text-sm hover:border-sky-400/60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-sky-400" />
              Open AI Tutor
            </button>
          </div>
        </div>
      </section>

      {/* 4-column Progress KPI Strip directly below hero */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0B1224] border border-[#192540] rounded-xl p-5">
          <div className="text-xs text-slate-400">Course Progress</div>
          <div className="font-display text-2xl font-semibold text-slate-50 tabular-nums mt-1">
            {pctComplete}%
          </div>
          <div className="text-xs text-slate-500 tabular-nums mt-1">
            {completedCount} of {TOTAL_TOPIC_COUNT} topics checked off
          </div>
          <div className="h-1.5 bg-[#152038] rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${pctComplete}%` }}
            />
          </div>
        </div>

        <div className="bg-[#0B1224] border border-[#192540] rounded-xl p-5">
          <div className="text-xs text-slate-400">Uploaded Notes & Pages</div>
          <div className="font-display text-2xl font-semibold text-slate-50 tabular-nums mt-1">
            {notesCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {isSignedIn ? 'Synced to your account' : 'Sign in to sync across devices'}
          </div>
        </div>

        <div className="bg-[#0B1224] border border-[#192540] rounded-xl p-5">
          <div className="text-xs text-slate-400">Practice Quizzes Taken</div>
          <div className="font-display text-2xl font-semibold text-slate-50 tabular-nums mt-1">
            {quizCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Curated + AI-generated drills
          </div>
        </div>

        <div className="bg-[#0B1224] border border-[#192540] rounded-xl p-5">
          <div className="text-xs text-slate-400">Logged Focus Time</div>
          <div className="font-display text-2xl font-semibold text-slate-50 tabular-nums mt-1">
            {focusMinutes} min
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {TOTAL_COURSE_HOURS} hrs total curriculum
          </div>
        </div>
      </section>

      {/* Course Units (Click to Check Off) — 2x2 Editorial Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-50">
              Course Units
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Click any checkbox to mark it complete, or click a topic title to open the full lesson and interactive lab.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="text-sm font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1.5 cursor-pointer"
          >
            Browse Full Curriculum
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {COURSE_UNITS.map((unit) => {
            const doneInUnit = unit.topics.filter((t) => progress[t.id]).length;
            const totalInUnit = unit.topics.length;
            const unitPct = Math.round((doneInUnit / totalInUnit) * 100);

            return (
              <article
                key={unit.id}
                className="flex flex-col bg-[#0B1224] border border-[#192540] rounded-2xl overflow-hidden hover:border-[#2A3D66] transition-colors"
              >
                {/* Unit Artwork Header */}
                <div className="relative h-48 overflow-hidden bg-[#060913]">
                  <GojoImage
                    src={unit.image}
                    alt={`Unit ${unit.number}: ${unit.title}`}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1224] via-[#0B1224]/35 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-sky-300 mb-0.5">
                        Unit {unit.number} · {unit.hours} hrs · {doneInUnit}/{totalInUnit} done
                      </div>
                      <h3 className="font-display text-lg font-semibold text-slate-50 leading-snug">
                        {unit.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-slate-200 tabular-nums shrink-0">
                      {unitPct}%
                    </span>
                  </div>
                </div>

                {/* Progress hairline */}
                <div className="h-[2px] bg-[#162038]">
                  <div
                    className="h-full bg-sky-400 transition-all duration-300"
                    style={{ width: `${unitPct}%` }}
                  />
                </div>

                {/* Click-to-check-off Subtopic List */}
                <div className="p-5 flex-1 flex flex-col">
                  <ul className="space-y-2.5 flex-1">
                    {unit.topics.map((topic) => {
                      const checked = Boolean(progress[topic.id]);
                      return (
                        <li
                          key={topic.id}
                          className="flex items-start gap-3 group"
                        >
                          <button
                            type="button"
                            onClick={() => onToggleTopic(unit.id, topic.id)}
                            aria-label={`Mark ${topic.shortTitle} as ${checked ? 'incomplete' : 'complete'}`}
                            className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              checked
                                ? 'bg-sky-400 border-sky-400 text-slate-950'
                                : 'bg-[#060913] border-[#33466E] hover:border-sky-400'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenTopic(topic.id)}
                            className={`text-left text-sm leading-snug transition-colors cursor-pointer flex-1 ${
                              checked
                                ? 'text-slate-400 line-through hover:text-slate-200'
                                : 'text-slate-200 group-hover:text-sky-300'
                            }`}
                          >
                            {topic.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="flex items-center justify-between gap-3 pt-4 mt-5 border-t border-[#162038]">
                    <button
                      type="button"
                      onClick={() => onOpenTopic(unit.topics[0].id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Open Lessons
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskGojoWithPrompt(
                          `Give me a sharp roadmap and intuition overview for Unit ${unit.number}: ${unit.title}. Highlight the most exam-tested concepts.`,
                          unit.id
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-100 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Ask Gojo
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Student Toolkit Row: Upload Notes, Practice, Focus Timer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-[#0B1224] border border-[#192540] rounded-2xl p-6 md:p-7 flex flex-col sm:flex-row items-center gap-6">
          <GojoImage
            src={GOJO_ASSETS.mentorAvatar}
            alt="Gojo Satoru AI Teaching Companion"
            className="w-24 h-24 rounded-2xl object-cover shrink-0 border border-sky-400/40"
          />
          <div className="flex-1 text-center sm:text-left">
            <h3 className="font-display text-lg font-semibold text-slate-50 mb-1.5">
              Upload Lecture Pages & Notes for Instant Tutoring
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Drop photos of textbook pages, handwritten derivations, PDFs, or Markdown notes. Gojo
              extracts formulas, highlights exam traps, and builds quizzes straight from your files.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-3">
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-400 text-slate-950 font-semibold text-xs hover:bg-sky-300 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Notes
              </button>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#101A30] border border-[#24365C] text-slate-100 font-medium text-xs hover:border-sky-400/60 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
                Start Practice Quiz
              </button>
            </div>
          </div>
        </div>

        {/* Pomodoro Focus Timer */}
        <div className="lg:col-span-4 bg-[#0B1224] border border-[#192540] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs text-slate-400">Study Focus Timer</div>
            <div className="font-mono text-4xl font-semibold text-slate-50 tabular-nums mt-2 tracking-tight">
              {mins}:{secs}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              25-minute deep study sprint
            </p>
          </div>

          <div className="flex items-center gap-2 mt-5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sky-400/15 border border-sky-400/50 text-sky-200 text-xs font-medium hover:bg-sky-400/25 transition-colors cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : 'Start Focus'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(25 * 60);
              }}
              aria-label="Reset focus timer"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#060913] border border-[#223154] text-slate-400 hover:text-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
