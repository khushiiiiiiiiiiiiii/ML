import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  increment,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  UnitId,
  NoteUnitId,
  QuizUnitId,
  CardUnitId,
  DifficultyLevel,
  StudyNote,
  QuizAttempt,
  FlashcardItem,
  ChatSessionItem,
  ChatMessageItem,
  UserProfileData,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
}

// ── User Profile ──
export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string
): Promise<UserProfileData> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid,
        displayName: String(data.displayName || displayName).slice(0, 100),
        email: String(data.email || email).slice(0, 200),
        focusMinutes: Number(data.focusMinutes) || 0,
        completedQuizCount: Number(data.completedQuizCount) || 0,
      };
    }
    const cleanName = (displayName || email.split('@')[0] || 'Student').slice(0, 100);
    const cleanEmail = email.slice(0, 200);
    await setDoc(ref, {
      uid,
      displayName: cleanName,
      email: cleanEmail,
      focusMinutes: 0,
      completedQuizCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      uid,
      displayName: cleanName,
      email: cleanEmail,
      focusMinutes: 0,
      completedQuizCount: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addFocusMinutes(uid: string, minutes: number): Promise<void> {
  const safeMin = Math.max(1, Math.min(Math.round(minutes), 180));
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      focusMinutes: increment(safeMin),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ── Topic Progress ──
export async function loadUserProgress(uid: string): Promise<Record<string, boolean>> {
  const path = `users/${uid}/progress`;
  try {
    const q = query(
      collection(db, 'users', uid, 'progress'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const map: Record<string, boolean> = {};
    snap.forEach((d) => {
      const data = d.data();
      map[String(data.topicId || d.id)] = Boolean(data.completed);
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTopicProgress(
  uid: string,
  unitId: UnitId,
  topicId: string,
  completed: boolean
): Promise<void> {
  const safeTopicId = topicId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `users/${uid}/progress/${safeTopicId}`;
  const ref = doc(db, 'users', uid, 'progress', safeTopicId);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        completed,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        unitId,
        topicId: safeTopicId,
        completed,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ── Study Notes ──
export async function loadStudyNotes(uid: string): Promise<StudyNote[]> {
  const path = `users/${uid}/notes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'notes'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        title: String(data.title || 'Untitled Note'),
        fileName: String(data.fileName || 'note.txt'),
        sourceType: (['image', 'pdf', 'text', 'markdown'].includes(data.sourceType)
          ? data.sourceType
          : 'text') as StudyNote['sourceType'],
        unitId: (['unit-1', 'unit-2', 'unit-3', 'unit-4', 'general'].includes(data.unitId)
          ? data.unitId
          : 'general') as NoteUnitId,
        rawText: String(data.rawText || ''),
        summary: String(data.summary || ''),
        keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints.map(String) : [],
        formulas: Array.isArray(data.formulas) ? data.formulas.map(String) : [],
        examTraps: Array.isArray(data.examTraps) ? data.examTraps.map(String) : [],
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStudyNote(
  uid: string,
  note: Omit<StudyNote, 'id' | 'ownerId' | 'createdAtMs' | 'updatedAtMs'>
): Promise<StudyNote> {
  const noteId = makeSafeId('note');
  const path = `users/${uid}/notes/${noteId}`;
  const cleanPayload = {
    ownerId: uid,
    title: note.title.trim().slice(0, 160) || 'Untitled Note',
    fileName: note.fileName.trim().slice(0, 160) || 'note.txt',
    sourceType: note.sourceType,
    unitId: note.unitId,
    rawText: note.rawText.slice(0, 12000),
    summary: note.summary.slice(0, 4000),
    keyPoints: note.keyPoints.slice(0, 12).map((s) => s.slice(0, 480)),
    formulas: note.formulas.slice(0, 12).map((s) => s.slice(0, 480)),
    examTraps: note.examTraps.slice(0, 12).map((s) => s.slice(0, 480)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'notes', noteId), cleanPayload);
    const now = Date.now();
    return {
      ...note,
      id: noteId,
      ownerId: uid,
      title: cleanPayload.title,
      fileName: cleanPayload.fileName,
      rawText: cleanPayload.rawText,
      summary: cleanPayload.summary,
      keyPoints: cleanPayload.keyPoints,
      formulas: cleanPayload.formulas,
      examTraps: cleanPayload.examTraps,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteStudyNote(uid: string, noteId: string): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ── Quiz Attempts ──
export async function loadQuizAttempts(uid: string): Promise<QuizAttempt[]> {
  const path = `users/${uid}/quizAttempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'quizAttempts'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        unitId: (['unit-1', 'unit-2', 'unit-3', 'unit-4', 'mixed', 'notes'].includes(data.unitId)
          ? data.unitId
          : 'mixed') as QuizUnitId,
        title: String(data.title || 'Practice Quiz'),
        difficulty: (['foundations', 'exam', 'master'].includes(data.difficulty)
          ? data.difficulty
          : 'exam') as DifficultyLevel,
        score: Number(data.score) || 0,
        totalQuestions: Number(data.totalQuestions) || 1,
        createdAtMs: tsToMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordQuizAttempt(
  uid: string,
  attempt: {
    unitId: QuizUnitId;
    title: string;
    difficulty: DifficultyLevel;
    score: number;
    totalQuestions: number;
  }
): Promise<QuizAttempt> {
  const attemptId = makeSafeId('quiz');
  const path = `users/${uid}/quizAttempts/${attemptId}`;
  const total = Math.max(1, Math.min(Math.round(attempt.totalQuestions), 50));
  const score = Math.max(0, Math.min(Math.round(attempt.score), total));
  const title = attempt.title.trim().slice(0, 160) || 'Practice Quiz';
  try {
    await setDoc(doc(db, 'users', uid, 'quizAttempts', attemptId), {
      ownerId: uid,
      unitId: attempt.unitId,
      title,
      difficulty: attempt.difficulty,
      score,
      totalQuestions: total,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', uid), {
      completedQuizCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    return {
      id: attemptId,
      ownerId: uid,
      unitId: attempt.unitId,
      title,
      difficulty: attempt.difficulty,
      score,
      totalQuestions: total,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ── Flashcards ──
export async function loadCustomFlashcards(uid: string): Promise<FlashcardItem[]> {
  const path = `users/${uid}/flashcards`;
  try {
    const q = query(
      collection(db, 'users', uid, 'flashcards'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(80)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        unitId: (['unit-1', 'unit-2', 'unit-3', 'unit-4', 'notes'].includes(data.unitId)
          ? data.unitId
          : 'notes') as CardUnitId,
        front: String(data.front || ''),
        back: String(data.back || ''),
        mastery: (['new', 'review', 'mastered'].includes(data.mastery)
          ? data.mastery
          : 'new') as FlashcardItem['mastery'],
        isBuiltIn: false,
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFlashcard(
  uid: string,
  unitId: CardUnitId,
  front: string,
  back: string
): Promise<FlashcardItem> {
  const cardId = makeSafeId('card');
  const path = `users/${uid}/flashcards/${cardId}`;
  const cleanFront = front.trim().slice(0, 600);
  const cleanBack = back.trim().slice(0, 1600);
  try {
    await setDoc(doc(db, 'users', uid, 'flashcards', cardId), {
      ownerId: uid,
      unitId,
      front: cleanFront,
      back: cleanBack,
      mastery: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = Date.now();
    return {
      id: cardId,
      ownerId: uid,
      unitId,
      front: cleanFront,
      back: cleanBack,
      mastery: 'new',
      isBuiltIn: false,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFlashcardMastery(
  uid: string,
  cardId: string,
  mastery: FlashcardItem['mastery']
): Promise<void> {
  const path = `users/${uid}/flashcards/${cardId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'flashcards', cardId), {
      mastery,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCustomFlashcard(uid: string, cardId: string): Promise<void> {
  const path = `users/${uid}/flashcards/${cardId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'flashcards', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ── Chat Sessions & Messages ──
export async function loadChatSessions(uid: string): Promise<ChatSessionItem[]> {
  const path = `users/${uid}/chatSessions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'chatSessions'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        title: String(data.title || 'Study Session'),
        unitId: (['unit-1', 'unit-2', 'unit-3', 'unit-4', 'general'].includes(data.unitId)
          ? data.unitId
          : 'general') as NoteUnitId,
        lastPreview: String(data.lastPreview || ''),
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createChatSession(
  uid: string,
  title: string,
  unitId: NoteUnitId,
  lastPreview: string
): Promise<ChatSessionItem> {
  const sessionId = makeSafeId('chat');
  const path = `users/${uid}/chatSessions/${sessionId}`;
  const cleanTitle = title.trim().slice(0, 120) || 'Study Session';
  const cleanPreview = lastPreview.trim().slice(0, 240);
  try {
    await setDoc(doc(db, 'users', uid, 'chatSessions', sessionId), {
      ownerId: uid,
      title: cleanTitle,
      unitId,
      lastPreview: cleanPreview,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = Date.now();
    return {
      id: sessionId,
      ownerId: uid,
      title: cleanTitle,
      unitId,
      lastPreview: cleanPreview,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateChatSessionPreview(
  uid: string,
  sessionId: string,
  lastPreview: string
): Promise<void> {
  const path = `users/${uid}/chatSessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'chatSessions', sessionId), {
      lastPreview: lastPreview.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadChatMessages(
  uid: string,
  sessionId: string
): Promise<ChatMessageItem[]> {
  const path = `users/${uid}/chatMessages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'chatMessages'),
      where('ownerId', '==', uid),
      where('sessionId', '==', sessionId),
      orderBy('createdAt', 'asc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        sessionId: String(data.sessionId),
        role: data.role === 'assistant' ? 'assistant' : 'user',
        content: String(data.content || ''),
        attachmentName: String(data.attachmentName || ''),
        createdAtMs: tsToMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function appendChatMessage(
  uid: string,
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  attachmentName = ''
): Promise<ChatMessageItem> {
  const messageId = makeSafeId('msg');
  const path = `users/${uid}/chatMessages/${messageId}`;
  const cleanContent = content.trim().slice(0, 8000) || '(attachment)';
  const cleanAttach = attachmentName.trim().slice(0, 160);
  try {
    await setDoc(doc(db, 'users', uid, 'chatMessages', messageId), {
      ownerId: uid,
      sessionId,
      role,
      content: cleanContent,
      attachmentName: cleanAttach,
      createdAt: serverTimestamp(),
    });
    return {
      id: messageId,
      ownerId: uid,
      sessionId,
      role,
      content: cleanContent,
      attachmentName: cleanAttach,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
