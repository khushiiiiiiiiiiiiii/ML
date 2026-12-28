import {
  CheckCircle2,
  XCircle,
  Loader2,
  RotateCw,
  ArrowRight,
  Trash2,
  Clock,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { COURSE_UNITS } from '../data/curriculum';
import { CURATED_QUIZ_BANK } from '../data/practiceBank';
import { GOJO_ASSETS } from '../lib/assets';
import { GojoImage } from './GojoImage';
import type {
  CardUnitId,
  DifficultyLevel,
  FlashcardItem,
  QuizAttempt,
  QuizQuestion,
  QuizUnitId,
  StudyNote,
} from '../types';

interface PracticeViewProps {
  notes: StudyNote[];
  attempts: QuizAttempt[];
  flashcards: FlashcardItem[];
  pendingQuizConfig: { unitId: QuizUnitId; topicTitle: string; noteText?: string } | null;
  onClearPendingQuiz: () => void;
  onRecordAttempt: (attempt: {
    unitId: QuizUnitId;
    title: string;
    difficulty: DifficultyLevel;
    score: number;
    totalQuestions: number;
  }) => Promise<void>;
  onUpdateCardMastery: (cardId: string, mastery: FlashcardItem['mastery']) => void;
  onAddAiFlashcards: (cards: Array<{ front: string; back: string }>, unitId: CardUnitId) => Promise<void>;
  onDeleteFlashcard: (cardId: string) => void;
}

export function PracticeView({
  notes,
  attempts,
  flashcards,
  pendingQuizConfig,
  onClearPendingQuiz,
  onRecordAttempt,
  onUpdateCardMastery,
  onAddAiFlashcards,
  onDeleteFlashcard,
}: PracticeViewProps) {
  const [mode, setMode] = useState<'quiz' | 'flashcards' | 'history'>('quiz');

  // Quiz setup
  const [quizUnit, setQuizUnit] = useState<QuizUnitId>('mixed');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('exam');
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [count, setCount] = useState(5);
  const [timedMode, setTimedMode] = useState(false);

  // Active quiz state
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Flashcards state
  const [cardFilter, setCardFilter] = useState<'all' | CardUnitId>('all');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardGenLoading, setCardGenLoading] = useState(false);
  const [cardGenError, setCardGenError] = useState<string | null>(null);

  useEffect(() => {
    if (activeQuestions.length === 0 || finished || !timedMode) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [activeQuestions.length, finished, timedMode]);

  useEffect(() => {
    if (pendingQuizConfig) {
      setMode('quiz');
      setQuizUnit(pendingQuizConfig.unitId);
      void startAiQuiz(
        pendingQuizConfig.topicTitle,
        pendingQuizConfig.unitId,
        difficulty,
        5,
        pendingQuizConfig.noteText
      );
      onClearPendingQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuizConfig]);

  const startCuratedQuiz = () => {
    const pool =
      quizUnit === 'mixed' || quizUnit === 'notes'
        ? [...CURATED_QUIZ_BANK]
        : CURATED_QUIZ_BANK.filter((q) => q.unitId === quizUnit);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length));
    const unitName =
      quizUnit === 'mixed'
        ? 'Mixed Units Quick Drill'
        : COURSE_UNITS.find((u) => u.id === quizUnit)?.title || 'Practice Drill';
    setActiveQuestions(shuffled);
    setQuizTitle(unitName);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
    setElapsedSec(0);
    setQuizError(null);
  };

  const startAiQuiz = async (
    topicTitle: string,
    targetUnit: QuizUnitId,
    diff: DifficultyLevel,
    qCount: number,
    noteText?: string
  ) => {
    setGenerating(true);
    setQuizError(null);
    try {
      const resp = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle,
          difficulty: diff,
          count: qCount,
          noteText,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to generate questions.');
      }
      setActiveQuestions(data.questions || []);
      setQuizTitle(`AI Quiz: ${topicTitle.slice(0, 60)}`);
      setQuizUnit(targetUnit);
      setCurrentIdx(0);
      setSelectedOpt(null);
      setScore(0);
      setFinished(false);
      setElapsedSec(0);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Unable to generate quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleLaunchAiQuiz = () => {
    const chosenNote = notes.find((n) => n.id === selectedNoteId);
    if (quizUnit === 'notes' && chosenNote) {
      void startAiQuiz(chosenNote.title, 'notes', difficulty, count, `${chosenNote.summary}\n${chosenNote.rawText}`);
      return;
    }
    const label =
      quizUnit === 'mixed'
        ? 'All 4 Advanced ML Course Units'
        : COURSE_UNITS.find((u) => u.id === quizUnit)?.title || 'Advanced ML';
    void startAiQuiz(label, quizUnit, difficulty, count, chosenNote?.rawText);
  };

  const handlePickOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === activeQuestions[currentIdx].correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (currentIdx + 1 >= activeQuestions.length) {
      setFinished(true);
      await onRecordAttempt({
        unitId: quizUnit,
        title: quizTitle,
        difficulty,
        score,
        totalQuestions: activeQuestions.length,
      });
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const filteredCards =
    cardFilter === 'all' ? flashcards : flashcards.filter((c) => c.unitId === cardFilter);
  const safeCardIdx = filteredCards.length > 0 ? cardIdx % filteredCards.length : 0;
  const activeCard = filteredCards[safeCardIdx];

  const handleGenerateFlashcards = async () => {
    setCardGenLoading(true);
    setCardGenError(null);
    try {
      const targetNote = cardFilter === 'notes' ? notes[0] : undefined;
      const topicTitle =
        cardFilter === 'all'
          ? 'All 4 Advanced ML Course Units'
          : cardFilter === 'notes' && targetNote
          ? targetNote.title
          : COURSE_UNITS.find((u) => u.id === cardFilter)?.title || 'Advanced ML';

      const resp = await fetch('/api/ai/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle,
          noteText: targetNote ? `${targetNote.summary}\n${targetNote.rawText}` : undefined,
          count: 5,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to generate flashcards.');
      await onAddAiFlashcards(data.cards || [], cardFilter === 'all' ? 'notes' : cardFilter);
      setCardIdx(0);
      setFlipped(false);
    } catch (err) {
      setCardGenError(err instanceof Error ? err.message : 'Unable to generate flashcards.');
    } finally {
      setCardGenLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 animate-soft-reveal">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#192540] bg-[#0B1224] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <GojoImage
            src={GOJO_ASSETS.unit2}
            alt="Practice Arena"
            className="w-24 h-20 rounded-xl object-cover object-top shrink-0 border border-sky-400/30 hidden sm:block"
          />
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-semibold text-slate-50">
              Practice Arena & Flashcards
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Drill curated exam questions, generate fresh AI quizzes from your notes, and master active recall.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#060913] border border-[#1B2846] rounded-lg shrink-0">
          {[
            { id: 'quiz', label: 'Quiz Arena' },
            { id: 'flashcards', label: 'Flashcards' },
            { id: 'history', label: `History (${attempts.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as typeof mode)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mode === tab.id ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* QUIZ MODE */}
      {mode === 'quiz' && (
        <div className="space-y-6">
          {generating ? (
            <div className="bg-[#0B1224] border border-[#192540] rounded-2xl p-12 text-center">
              <Loader2 className="w-8 h-8 text-sky-400 animate-spin mx-auto mb-3" />
              <div className="font-display text-lg font-semibold text-slate-50">
                Gojo is crafting custom practice questions...
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Tailoring distractors, math rigor, and explanations for your level.
              </p>
            </div>
          ) : activeQuestions.length === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-[#0B1224] border border-[#192540] rounded-2xl p-6 space-y-5">
                <h2 className="font-display text-lg font-semibold text-slate-50">
                  Configure Your Session
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Unit / Source</label>
                    <select
                      value={quizUnit}
                      onChange={(e) => setQuizUnit(e.target.value as QuizUnitId)}
                      className="w-full bg-[#060913] border border-[#223154] rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
                    >
                      <option value="mixed">All 4 Course Units (Mixed)</option>
                      {COURSE_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          Unit {u.number}: {u.title}
                        </option>
                      ))}
                      {notes.length > 0 && <option value="notes">From My Uploaded Notes</option>}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Difficulty</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                      className="w-full bg-[#060913] border border-[#223154] rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
                    >
                      <option value="foundations">Foundations (Intuition)</option>
                      <option value="exam">University Exam Prep</option>
                      <option value="master">Deep Mastery (Hard)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Question Count</label>
                    <select
                      value={count}
                      onChange={(e) => setCount(Number(e.target.value))}
                      className="w-full bg-[#060913] border border-[#223154] rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
                    >
                      <option value={3}>3 Questions (Sprint)</option>
                      <option value={5}>5 Questions (Standard)</option>
                      <option value={8}>8 Questions (Exam Set)</option>
                    </select>
                  </div>

                  {notes.length > 0 && (
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">
                        Optional Note Context
                      </label>
                      <select
                        value={selectedNoteId}
                        onChange={(e) => setSelectedNoteId(e.target.value)}
                        className="w-full bg-[#060913] border border-[#223154] rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
                      >
                        <option value="">None</option>
                        {notes.map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <label className="inline-flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={timedMode}
                    onChange={(e) => setTimedMode(e.target.checked)}
                    className="accent-sky-400 w-4 h-4"
                  />
                  Enable elapsed timer for exam pacing
                </label>

                {quizError && (
                  <div className="rounded-lg bg-rose-950/40 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200">
                    {quizError}
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleLaunchAiQuiz}
                    className="px-5 py-2.5 rounded-lg bg-sky-400 text-slate-950 font-semibold text-sm hover:bg-sky-300 transition-colors cursor-pointer"
                  >
                    Generate Fresh AI Quiz
                  </button>
                  <button
                    type="button"
                    onClick={startCuratedQuiz}
                    className="px-5 py-2.5 rounded-lg bg-[#101A30] border border-[#24365C] text-slate-100 font-medium text-sm hover:border-sky-400/60 transition-colors cursor-pointer"
                  >
                    Start Instant Curated Drill
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 bg-[#0B1224] border border-[#192540] rounded-2xl p-6 text-center space-y-3">
                <GojoImage
                  src={GOJO_ASSETS.mentorAvatar}
                  alt="Gojo quiz coach"
                  className="w-20 h-20 rounded-full object-cover mx-auto border border-sky-400/50"
                />
                <h3 className="font-display text-base font-semibold text-slate-50">
                  Gojo’s Exam Rule
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Do not just celebrate right answers—read every wrong distractor explanation. Knowing
                  why a trap fails locks in the concept permanently.
                </p>
              </div>
            </div>
          ) : finished ? (
            <div className="bg-[#0B1224] border border-[#192540] rounded-2xl p-8 md:p-10 text-center max-w-xl mx-auto space-y-5">
              <GojoImage
                src={GOJO_ASSETS.mentorAvatar}
                alt="Gojo quiz result"
                className="w-20 h-20 rounded-full object-cover mx-auto border border-sky-400/60"
              />
              <div>
                <div className="text-xs text-sky-300 font-medium mb-1">{quizTitle}</div>
                <div className="font-display text-4xl font-semibold text-slate-50 tabular-nums">
                  {score} / {activeQuestions.length}
                </div>
                <p className="text-sm text-slate-400 mt-2">
                  {score / activeQuestions.length >= 0.8
                    ? 'Clean domain sweep! You have these concepts locked down.'
                    : score / activeQuestions.length >= 0.5
                    ? 'Solid progress—review the explanations on missed questions and run another set.'
                    : 'Good warm-up. Check the lesson intuition or ask Gojo to break down those missed items.'}
                </p>
                {timedMode && (
                  <div className="text-xs font-mono text-slate-500 mt-2 tabular-nums">
                    Completed in {Math.floor(elapsedSec / 60)}m {elapsedSec % 60}s
                  </div>
                )}
              </div>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveQuestions([])}
                  className="px-5 py-2.5 rounded-lg bg-sky-400 text-slate-950 font-semibold text-sm hover:bg-sky-300 cursor-pointer"
                >
                  New Practice Set
                </button>
              </div>
            </div>
          ) : (
            /* Active question card */
            <div className="max-w-3xl mx-auto bg-[#0B1224] border border-[#192540] rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {quizTitle} · Question {currentIdx + 1} of {activeQuestions.length}
                </span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  {timedMode && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
                    </span>
                  )}
                  <span className="text-sky-300">Score: {score}</span>
                </div>
              </div>

              <div className="h-1 bg-[#162038] rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-400 transition-all duration-200"
                  style={{ width: `${((currentIdx + 1) / activeQuestions.length) * 100}%` }}
                />
              </div>

              <div>
                <div className="text-[11px] font-medium text-sky-300 mb-2">
                  {activeQuestions[currentIdx].topicTag}
                </div>
                <h2 className="font-display text-lg md:text-xl font-semibold text-slate-50 leading-snug">
                  {activeQuestions[currentIdx].question}
                </h2>
              </div>

              <div className="space-y-2.5">
                {activeQuestions[currentIdx].options.map((opt, idx) => {
                  const isCorrect = idx === activeQuestions[currentIdx].correctIndex;
                  const isSelected = idx === selectedOpt;
                  let style =
                    'bg-[#060913] border-[#1E2C4A] text-slate-200 hover:border-sky-400/60';
                  if (selectedOpt !== null) {
                    if (isCorrect) {
                      style = 'bg-emerald-500/15 border-emerald-400 text-emerald-100';
                    } else if (isSelected) {
                      style = 'bg-rose-500/15 border-rose-400 text-rose-100';
                    } else {
                      style = 'bg-[#060913] border-[#162038] text-slate-500';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => handlePickOption(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-start gap-3 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="font-mono text-xs opacity-70 mt-0.5">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="flex-1">{opt}</span>
                      {selectedOpt !== null && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {selectedOpt !== null && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="bg-[#0C152B] border border-[#22345B] rounded-xl p-4 space-y-3">
                  <div className="text-xs font-semibold text-sky-300">
                    Gojo’s Explanation
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {activeQuestions[currentIdx].explanation}
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handleNext()}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sky-400 text-slate-950 font-semibold text-xs hover:bg-sky-300 cursor-pointer"
                    >
                      {currentIdx + 1 >= activeQuestions.length ? 'Finish & Save Score' : 'Next Question'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* FLASHCARDS MODE */}
      {mode === 'flashcards' && (
        <div className="space-y-6 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={cardFilter}
              onChange={(e) => {
                setCardFilter(e.target.value as typeof cardFilter);
                setCardIdx(0);
                setFlipped(false);
              }}
              className="bg-[#0B1224] border border-[#223154] rounded-lg px-3 py-2 text-xs text-slate-200"
            >
              <option value="all">All Decks ({flashcards.length})</option>
              {COURSE_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.number}: {u.title}
                </option>
              ))}
              <option value="notes">My AI / Notes Cards</option>
            </select>

            <button
              type="button"
              onClick={() => void handleGenerateFlashcards()}
              disabled={cardGenLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-400 text-slate-950 font-semibold text-xs hover:bg-sky-300 disabled:opacity-50 cursor-pointer"
            >
              {cardGenLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Generate 5 AI Flashcards
            </button>
          </div>

          {cardGenError && (
            <div className="rounded-lg bg-rose-950/40 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200">
              {cardGenError}
            </div>
          )}

          {activeCard ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[260px] bg-[#0B1224] border border-[#22345B] rounded-2xl p-8 flex flex-col items-center justify-center text-center hover:border-sky-400/70 transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-medium text-sky-300 mb-3">
                  {flipped ? 'Answer' : 'Prompt'} · Card {safeCardIdx + 1} of {filteredCards.length} · Mastery: {activeCard.mastery}
                </div>
                <p
                  className={`leading-relaxed max-w-xl ${
                    flipped ? 'text-sm md:text-base text-slate-200' : 'font-display text-xl font-semibold text-slate-50'
                  }`}
                >
                  {flipped ? activeCard.back : activeCard.front}
                </p>
                <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 mt-6">
                  <RotateCw className="w-3 h-3" />
                  Click card to flip
                </div>
              </button>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateCardMastery(activeCard.id, 'review');
                      setFlipped(false);
                      setCardIdx((i) => i + 1);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-medium hover:bg-amber-500/25 cursor-pointer"
                  >
                    Needs Review
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateCardMastery(activeCard.id, 'mastered');
                      setFlipped(false);
                      setCardIdx((i) => i + 1);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-medium hover:bg-emerald-500/25 cursor-pointer"
                  >
                    Mastered
                  </button>
                  {!activeCard.isBuiltIn && (
                    <button
                      type="button"
                      onClick={() => onDeleteFlashcard(activeCard.id)}
                      aria-label="Delete flashcard"
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCardIdx((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#0B1224] border border-[#223154] text-xs text-slate-200 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCardIdx((i) => (i + 1) % filteredCards.length);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#0B1224] border border-[#223154] text-xs text-slate-200 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#0B1224] border border-[#192540] rounded-2xl p-10 text-center text-sm text-slate-400">
              No flashcards in this filter yet. Generate AI flashcards above!
            </div>
          )}
        </div>
      )}

      {/* HISTORY MODE */}
      {mode === 'history' && (
        <div className="bg-[#0B1224] border border-[#192540] rounded-2xl overflow-hidden">
          {attempts.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              Complete your first practice quiz to start tracking scores.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#192540] text-xs text-slate-400">
                    <th className="px-5 py-3.5 font-medium">Quiz</th>
                    <th className="px-5 py-3.5 font-medium">Difficulty</th>
                    <th className="px-5 py-3.5 font-medium text-right">Score</th>
                    <th className="px-5 py-3.5 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#162038]">
                  {attempts.map((a) => (
                    <tr key={a.id} className="hover:bg-[#0F182F]/60">
                      <td className="px-5 py-3.5 font-medium text-slate-100">{a.title}</td>
                      <td className="px-5 py-3.5 text-slate-400 capitalize">{a.difficulty}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-sky-300 tabular-nums">
                        {a.score}/{a.totalQuestions} ({Math.round((a.score / a.totalQuestions) * 100)}%)
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-slate-500 tabular-nums">
                        {new Date(a.createdAtMs).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
