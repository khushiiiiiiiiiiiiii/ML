export type UnitId = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4';
export type NoteUnitId = UnitId | 'general';
export type QuizUnitId = UnitId | 'mixed' | 'notes';
export type CardUnitId = UnitId | 'notes';
export type DifficultyLevel = 'foundations' | 'exam' | 'master';
export type NavTab = 'home' | 'curriculum' | 'tutor' | 'notes' | 'practice' | 'cheatsheet';

export interface FormulaItem {
  label: string;
  latex: string;
  note: string;
}

export interface ComparisonRow {
  feature: string;
  values: string[];
}

export interface TopicData {
  id: string;
  unitId: UnitId;
  order: number;
  title: string;
  shortTitle: string;
  summary: string;
  durationMin: number;
  gojoTip: string;
  intuition: string[];
  keyConcepts: Array<{ name: string; detail: string }>;
  formulas: FormulaItem[];
  comparison?: {
    headers: string[];
    rows: ComparisonRow[];
  };
  codeTitle: string;
  codeSnippet: string;
  examTraps: string[];
  labType?: 'svm-trees' | 'evaluation-cv' | 'processing-outliers' | 'selection-timeseries' | 'plotly-bokeh';
}

export interface UnitData {
  id: UnitId;
  number: number;
  title: string;
  hours: number;
  subtitle: string;
  description: string;
  image: string;
  accentHex: string;
  topics: TopicData[];
}

export interface StudyNote {
  id: string;
  ownerId: string;
  title: string;
  fileName: string;
  sourceType: 'image' | 'pdf' | 'text' | 'markdown';
  unitId: NoteUnitId;
  rawText: string;
  summary: string;
  keyPoints: string[];
  formulas: string[];
  examTraps: string[];
  createdAtMs: number;
  updatedAtMs: number;
  localPreviewUrl?: string;
}

export interface QuizQuestion {
  id: string;
  unitId?: UnitId | 'notes';
  difficulty?: DifficultyLevel;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topicTag: string;
}

export interface QuizAttempt {
  id: string;
  ownerId: string;
  unitId: QuizUnitId;
  title: string;
  difficulty: DifficultyLevel;
  score: number;
  totalQuestions: number;
  createdAtMs: number;
}

export interface FlashcardItem {
  id: string;
  ownerId?: string;
  unitId: CardUnitId;
  front: string;
  back: string;
  mastery: 'new' | 'review' | 'mastered';
  isBuiltIn?: boolean;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface ChatSessionItem {
  id: string;
  ownerId: string;
  title: string;
  unitId: NoteUnitId;
  lastPreview: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ChatMessageItem {
  id: string;
  ownerId?: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  attachmentName: string;
  createdAtMs: number;
  localAttachmentPreview?: string;
}

export interface AttachmentPayload {
  mimeType: string;
  base64Data: string;
  fileName: string;
  previewUrl?: string;
}

export interface FormulaReference {
  id: string;
  unitId: UnitId;
  title: string;
  latex: string;
  explanation: string;
  whenToUse: string;
}

export interface CodeRecipe {
  id: string;
  unitId: UnitId;
  title: string;
  library: string;
  code: string;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  focusMinutes: number;
  completedQuizCount: number;
}
