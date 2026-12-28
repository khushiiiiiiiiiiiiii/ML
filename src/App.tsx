import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  auth,
  googleProvider,
  ensureUserProfile,
  addFocusMinutes,
  loadUserProgress,
  saveTopicProgress,
  loadStudyNotes,
  createStudyNote,
  deleteStudyNote,
  loadQuizAttempts,
  recordQuizAttempt,
  loadCustomFlashcards,
  saveFlashcard,
  updateFlashcardMastery,
  deleteCustomFlashcard,
  loadChatSessions,
  createChatSession,
  updateChatSessionPreview,
  loadChatMessages,
  appendChatMessage,
} from './lib/firebase';
import { COURSE_UNITS } from './data/curriculum';
import { BUILT_IN_FLASHCARDS } from './data/practiceBank';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { LessonView } from './components/LessonView';
import { TutorView } from './components/TutorView';
import { NotesVaultView } from './components/NotesVaultView';
import { PracticeView } from './components/PracticeView';
import { CheatsheetView } from './components/CheatsheetView';
import { FloatingGojoDrawer } from './components/FloatingGojoDrawer';
import type {
  AttachmentPayload,
  CardUnitId,
  ChatMessageItem,
  ChatSessionItem,
  DifficultyLevel,
  FlashcardItem,
  NavTab,
  NoteUnitId,
  QuizAttempt,
  QuizUnitId,
  StudyNote,
  UnitId,
} from './types';

const LS_PROGRESS = 'limitless_ml_progress_v1';
const LS_NOTES = 'limitless_ml_notes_v1';
const LS_ATTEMPTS = 'limitless_ml_attempts_v1';
const LS_FOCUS = 'limitless_ml_focus_v1';
const LS_CARDS = 'limitless_ml_cards_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

function AppInner() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(COURSE_UNITS[0].topics[0].id);

  // Auth
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Student Data
  const [progress, setProgress] = useState<Record<string, boolean>>(() =>
    readJson<Record<string, boolean>>(LS_PROGRESS, {})
  );
  const [notes, setNotes] = useState<StudyNote[]>(() =>
    readJson<StudyNote[]>(LS_NOTES, [])
  );
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() =>
    readJson<QuizAttempt[]>(LS_ATTEMPTS, [])
  );
  const [customCards, setCustomCards] = useState<FlashcardItem[]>(() =>
    readJson<FlashcardItem[]>(LS_CARDS, [])
  );
  const [builtInMastery, setBuiltInMastery] = useState<Record<string, FlashcardItem['mastery']>>({});
  const [focusMinutes, setFocusMinutes] = useState<number>(() =>
    readJson<number>(LS_FOCUS, 0)
  );

  // Chat state
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [initialTutorPrompt, setInitialTutorPrompt] = useState<{
    text: string;
    unitId: NoteUnitId;
    noteText?: string;
  } | null>(null);

  // Notes state
  const [noteAnalyzing, setNoteAnalyzing] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  // Pending quiz trigger from Lesson / Notes
  const [pendingQuizConfig, setPendingQuizConfig] = useState<{
    unitId: QuizUnitId;
    topicTitle: string;
    noteText?: string;
  } | null>(null);

  // Auth listener & Firestore hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSessions([]);
        setActiveSessionId(null);
        setMessages([]);
        return;
      }

      try {
        const profile = await ensureUserProfile(
          nextUser.uid,
          nextUser.displayName || 'Student',
          nextUser.email || ''
        );
        setFocusMinutes(profile.focusMinutes);
        const [cloudProg, cloudNotes, cloudAttempts, cloudCards, cloudSessions] =
          await Promise.all([
            loadUserProgress(nextUser.uid),
            loadStudyNotes(nextUser.uid),
            loadQuizAttempts(nextUser.uid),
            loadCustomFlashcards(nextUser.uid),
            loadChatSessions(nextUser.uid),
          ]);
        setProgress(cloudProg);
        setNotes(cloudNotes);
        setAttempts(cloudAttempts);
        setCustomCards(cloudCards);
        setSessions(cloudSessions);
        if (cloudSessions.length > 0) {
          setActiveSessionId(cloudSessions[0].id);
          const msgs = await loadChatMessages(nextUser.uid, cloudSessions[0].id);
          setMessages(msgs);
        }
      } catch (err) {
        console.error('Failed to sync Firestore profile:', err);
      }
    });
    return unsub;
  }, []);

  // Guest localStorage sync
  useEffect(() => {
    if (!authReady || user) return;
    writeJson(LS_PROGRESS, progress);
  }, [authReady, user, progress]);

  useEffect(() => {
    if (!authReady || user) return;
    writeJson(LS_NOTES, notes.slice(0, 20));
  }, [authReady, user, notes]);

  useEffect(() => {
    if (!authReady || user) return;
    writeJson(LS_ATTEMPTS, attempts.slice(0, 30));
  }, [authReady, user, attempts]);

  useEffect(() => {
    if (!authReady || user) return;
    writeJson(LS_CARDS, customCards.slice(0, 50));
  }, [authReady, user, customCards]);

  useEffect(() => {
    if (!authReady || user) return;
    writeJson(LS_FOCUS, focusMinutes);
  }, [authReady, user, focusMinutes]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was canceled.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  // Toggle curriculum topic checkbox
  const handleToggleTopic = useCallback(
    (unitId: UnitId, topicId: string) => {
      setProgress((prev) => {
        const nextVal = !prev[topicId];
        if (user) {
          void saveTopicProgress(user.uid, unitId, topicId, nextVal);
        }
        return { ...prev, [topicId]: nextVal };
      });
    },
    [user]
  );

  const handleAddFocusMinutes = useCallback(
    (mins: number) => {
      setFocusMinutes((prev) => prev + mins);
      if (user) {
        void addFocusMinutes(user.uid, mins);
      }
    },
    [user]
  );

  // AI Tutor handlers
  const handleSelectSession = async (sessionId: string) => {
    setActiveSessionId(sessionId);
    setChatError(null);
    if (user) {
      const msgs = await loadChatMessages(user.uid, sessionId);
      setMessages(msgs);
    }
  };

  const handleNewSession = () => {
    setActiveSessionId(null);
    setMessages([]);
    setChatError(null);
  };

  const handleSendTutorMessage = async ({
    question,
    unitId,
    noteText,
    attachment,
  }: {
    question: string;
    unitId: NoteUnitId;
    noteText?: string;
    attachment: AttachmentPayload | null;
  }) => {
    setChatSending(true);
    setChatError(null);

    const unitObj = COURSE_UNITS.find((u) => u.id === unitId);
    const unitContext = unitObj
      ? `Unit ${unitObj.number}: ${unitObj.title} — Topics: ${unitObj.topics.map((t) => t.title).join('; ')}`
      : 'Full Advanced ML course covering Algorithms, Evaluation/Tuning, Data Processing, Feature Selection, Time-Series, and Plotly/Bokeh.';

    const tempUserMsg: ChatMessageItem = {
      id: `local-u-${Date.now()}`,
      sessionId: activeSessionId || 'local',
      role: 'user',
      content: question,
      attachmentName: attachment?.fileName || '',
      createdAtMs: Date.now(),
      localAttachmentPreview: attachment?.previewUrl,
    };

    const historySnapshot = [...messages, tempUserMsg].slice(-8).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      let sid = activeSessionId;
      if (user && !sid) {
        const created = await createChatSession(
          user.uid,
          question.slice(0, 60) || 'Uploaded Page Study',
          unitId,
          question.slice(0, 120)
        );
        sid = created.id;
        setActiveSessionId(sid);
        setSessions((prev) => [created, ...prev]);
      }

      if (user && sid) {
        await appendChatMessage(user.uid, sid, 'user', question, attachment?.fileName || '');
      }

      const resp = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          unitContext,
          noteText,
          history: historySnapshot.slice(0, -1),
          attachment: attachment
            ? {
                mimeType: attachment.mimeType,
                base64Data: attachment.base64Data,
                fileName: attachment.fileName,
              }
            : null,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Tutor request failed.');

      const replyText = String(data.reply || '');
      const tempBotMsg: ChatMessageItem = {
        id: `local-a-${Date.now()}`,
        sessionId: sid || 'local',
        role: 'assistant',
        content: replyText,
        attachmentName: '',
        createdAtMs: Date.now(),
      };
      setMessages((prev) => [...prev, tempBotMsg]);

      if (user && sid) {
        await appendChatMessage(user.uid, sid, 'assistant', replyText);
        await updateChatSessionPreview(user.uid, sid, replyText.slice(0, 140));
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI tutor.');
    } finally {
      setChatSending(false);
    }
  };

  // Notes Vault handlers
  const handleAnalyzeAndSaveNote = async ({
    title,
    rawText,
    sourceType,
    attachment,
  }: {
    title: string;
    rawText: string;
    sourceType: StudyNote['sourceType'];
    attachment: AttachmentPayload | null;
  }) => {
    setNoteAnalyzing(true);
    setNoteError(null);
    try {
      const resp = await fetch('/api/ai/analyze-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          rawText,
          attachment: attachment
            ? {
                mimeType: attachment.mimeType,
                base64Data: attachment.base64Data,
                fileName: attachment.fileName,
              }
            : null,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to analyze page.');

      const baseNote: Omit<StudyNote, 'id' | 'ownerId' | 'createdAtMs' | 'updatedAtMs'> = {
        title: String(data.suggestedTitle || title).slice(0, 150),
        fileName: attachment?.fileName || `${title.slice(0, 40)}.txt`,
        sourceType,
        unitId: (data.unitId || 'general') as NoteUnitId,
        rawText: String(data.extractedText || rawText || '').slice(0, 12000),
        summary: String(data.summary || '').slice(0, 3800),
        keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
        formulas: Array.isArray(data.formulas) ? data.formulas : [],
        examTraps: Array.isArray(data.examTraps) ? data.examTraps : [],
      };

      if (user) {
        const saved = await createStudyNote(user.uid, baseNote);
        setNotes((prev) => [{ ...saved, localPreviewUrl: attachment?.previewUrl }, ...prev]);
      } else {
        const now = Date.now();
        setNotes((prev) => [
          {
            ...baseNote,
            id: `local-note-${now}`,
            ownerId: 'guest',
            createdAtMs: now,
            updatedAtMs: now,
          },
          ...prev,
        ]);
      }
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Unable to analyze uploaded note.');
    } finally {
      setNoteAnalyzing(false);
    }
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (user && !noteId.startsWith('local-')) {
      void deleteStudyNote(user.uid, noteId);
    }
  };

  // Quiz & Flashcard handlers
  const handleRecordAttempt = async (attempt: {
    unitId: QuizUnitId;
    title: string;
    difficulty: DifficultyLevel;
    score: number;
    totalQuestions: number;
  }) => {
    if (user) {
      const saved = await recordQuizAttempt(user.uid, attempt);
      setAttempts((prev) => [saved, ...prev]);
    } else {
      const localAttempt: QuizAttempt = {
        ...attempt,
        id: `local-quiz-${Date.now()}`,
        ownerId: 'guest',
        createdAtMs: Date.now(),
      };
      setAttempts((prev) => [localAttempt, ...prev]);
    }
  };

  const allFlashcards: FlashcardItem[] = [
    ...customCards,
    ...BUILT_IN_FLASHCARDS.map((c) => ({
      ...c,
      mastery: builtInMastery[c.id] || c.mastery,
    })),
  ];

  const handleUpdateCardMastery = (cardId: string, mastery: FlashcardItem['mastery']) => {
    const isBuiltIn = BUILT_IN_FLASHCARDS.some((c) => c.id === cardId);
    if (isBuiltIn) {
      setBuiltInMastery((prev) => ({ ...prev, [cardId]: mastery }));
      return;
    }
    setCustomCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, mastery } : c)));
    if (user && !cardId.startsWith('local-')) {
      void updateFlashcardMastery(user.uid, cardId, mastery);
    }
  };

  const handleAddAiFlashcards = async (
    cards: Array<{ front: string; back: string }>,
    unitId: CardUnitId
  ) => {
    if (user) {
      const savedList: FlashcardItem[] = [];
      for (const c of cards.slice(0, 6)) {
        const saved = await saveFlashcard(user.uid, unitId, c.front, c.back);
        savedList.push(saved);
      }
      setCustomCards((prev) => [...savedList, ...prev]);
    } else {
      const now = Date.now();
      const localCards: FlashcardItem[] = cards.slice(0, 6).map((c, idx) => ({
        id: `local-card-${now}-${idx}`,
        unitId,
        front: c.front,
        back: c.back,
        mastery: 'new',
        isBuiltIn: false,
        createdAtMs: now,
      }));
      setCustomCards((prev) => [...localCards, ...prev]);
    }
  };

  const handleDeleteFlashcard = (cardId: string) => {
    setCustomCards((prev) => prev.filter((c) => c.id !== cardId));
    if (user && !cardId.startsWith('local-')) {
      void deleteCustomFlashcard(user.uid, cardId);
    }
  };

  const handleMakeFlashcardsFromNote = async (note: StudyNote) => {
    setActiveTab('practice');
    try {
      const resp = await fetch('/api/ai/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: note.title,
          noteText: `${note.summary}\n${note.rawText}`,
          count: 5,
        }),
      });
      const data = await resp.json();
      if (resp.ok && Array.isArray(data.cards)) {
        await handleAddAiFlashcards(data.cards, 'notes');
      }
    } catch (err) {
      console.error('Flashcard creation error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        userEmail={user?.email || null}
        userDisplayName={user?.displayName || null}
        authBusy={authBusy}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      {authError && (
        <div className="max-w-[1440px] w-full mx-auto px-5 md:px-8 pt-4">
          <div className="rounded-lg bg-rose-950/40 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200 flex items-center justify-between">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="text-rose-300 underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 md:px-8 pt-8">
        {activeTab === 'home' && (
          <HomeView
            progress={progress}
            notesCount={notes.length}
            quizCount={attempts.length}
            focusMinutes={focusMinutes}
            onToggleTopic={handleToggleTopic}
            onOpenTopic={(topicId) => {
              setSelectedTopicId(topicId);
              setActiveTab('curriculum');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigate={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddFocusMinutes={handleAddFocusMinutes}
            onAskGojoWithPrompt={(text, unitId) => {
              setInitialTutorPrompt({ text, unitId });
              setActiveTab('tutor');
            }}
            isSignedIn={Boolean(user)}
          />
        )}

        {activeTab === 'curriculum' && (
          <LessonView
            selectedTopicId={selectedTopicId}
            progress={progress}
            onSelectTopic={(topicId) => {
              setSelectedTopicId(topicId);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleTopic={handleToggleTopic}
            onAskGojo={(text, unitId) => {
              setInitialTutorPrompt({ text, unitId });
              setActiveTab('tutor');
            }}
            onQuizTopic={(unitId, topicTitle) => {
              setPendingQuizConfig({ unitId, topicTitle });
              setActiveTab('practice');
            }}
          />
        )}

        {activeTab === 'tutor' && (
          <TutorView
            sessions={sessions}
            activeSessionId={activeSessionId}
            messages={messages}
            notes={notes}
            initialPrompt={initialTutorPrompt}
            onClearInitialPrompt={() => setInitialTutorPrompt(null)}
            onSelectSession={(sid) => void handleSelectSession(sid)}
            onNewSession={handleNewSession}
            onSendMessage={handleSendTutorMessage}
            sending={chatSending}
            errorMsg={chatError}
            isSignedIn={Boolean(user)}
          />
        )}

        {activeTab === 'notes' && (
          <NotesVaultView
            notes={notes}
            analyzing={noteAnalyzing}
            errorMsg={noteError}
            onAnalyzeAndSave={handleAnalyzeAndSaveNote}
            onDeleteNote={handleDeleteNote}
            onAskGojoAboutNote={(note) => {
              setInitialTutorPrompt({
                text: `Walk me through my uploaded note "${note.title}". Summarize the core ideas, clarify the equations, and quiz me on one tricky exam trap.`,
                unitId: note.unitId,
                noteText: note.rawText,
              });
              setActiveTab('tutor');
            }}
            onQuizFromNote={(note) => {
              setPendingQuizConfig({
                unitId: 'notes',
                topicTitle: note.title,
                noteText: `${note.summary}\n${note.rawText}`,
              });
              setActiveTab('practice');
            }}
            onMakeFlashcardsFromNote={(note) => void handleMakeFlashcardsFromNote(note)}
            isSignedIn={Boolean(user)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            notes={notes}
            attempts={attempts}
            flashcards={allFlashcards}
            pendingQuizConfig={pendingQuizConfig}
            onClearPendingQuiz={() => setPendingQuizConfig(null)}
            onRecordAttempt={handleRecordAttempt}
            onUpdateCardMastery={handleUpdateCardMastery}
            onAddAiFlashcards={handleAddAiFlashcards}
            onDeleteFlashcard={handleDeleteFlashcard}
          />
        )}

        {activeTab === 'cheatsheet' && <CheatsheetView />}
      </main>

      <footer className="border-t border-[#162038] bg-[#060913] mt-auto">
        <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Limitless ML · Advanced Machine Learning Study Platform</span>
          <span>4 Units · 45 Hours · Progress synced {user ? 'to cloud' : 'locally'}</span>
        </div>
      </footer>

      {activeTab !== 'tutor' && (
        <FloatingGojoDrawer onOpenFullTutor={() => setActiveTab('tutor')} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}
