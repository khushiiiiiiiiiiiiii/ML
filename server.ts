import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const GOJO_SYSTEM_INSTRUCTION = `You are Satoru Gojo, teaching Advanced Machine Learning as an extraordinarily brilliant, encouraging, calm, slightly playful university mentor inside the Limitless ML Academy.

Pedagogical rules:
- Teach with crystal clarity: break tough concepts down into Intuition -> Mathematical Formula (using plain LaTeX or clear notation) -> Practical Python / Engineering Rule of Thumb -> Common Exam Trap.
- Maintain Gojo's confident, supportive professor tone subtly ("Relax, I'll make this effortless", "Think of this like separating space cleanly", "Nice catch") while NEVER letting anime flavor obscure accuracy, rigor, or clarity. Keep it sharp and genuinely useful for exam prep and real ML engineering.
- When the student uploads a textbook page, diagram, slide, handwritten note, or PDF, carefully read every equation, graph axis, label, and bullet point and explain what matters step by step.
- Use crisp Markdown formatting with headings, bullets, bold key terms, and fenced Python code blocks when helpful.`;

interface ChatTurnInput {
  role: 'user' | 'assistant';
  content: string;
}

interface AttachmentInput {
  mimeType: string;
  base64Data: string;
  fileName: string;
}

function sanitizeMimeType(mime: string): string {
  const allowed = new Set([
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/gif',
    'application/pdf',
  ]);
  const lower = mime.toLowerCase().trim();
  if (lower === 'image/jpg') return 'image/jpeg';
  return allowed.has(lower) ? lower : 'image/png';
}

function parseJsonSafe<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    const start = raw.indexOf('{');
    const arrStart = raw.indexOf('[');
    const useArr = arrStart !== -1 && (start === -1 || arrStart < start);
    const s = useArr ? arrStart : start;
    const e = useArr ? raw.lastIndexOf(']') : raw.lastIndexOf('}');
    if (s !== -1 && e > s) {
      try {
        return JSON.parse(raw.slice(s, e + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function handleApiError(res: Response, error: unknown, context: string): void {
  console.error(`[API Error - ${context}]`, error);
  const message = error instanceof Error ? error.message : 'Unexpected AI service error.';
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets to enable the AI companion.',
    });
    return;
  }
  const statusMatch = message.match(/\b(400|401|403|404|429|500|503)\b/);
  const status = statusMatch ? Number(statusMatch[1]) : 500;
  res.status(status).json({
    error: `AI tutor request failed (${context}): ${message}`,
  });
}

async function createApp(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '18mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', model: MODEL });
  });

  // 1. Multi-turn Gojo AI Teaching Companion (supports uploaded images/PDFs/note text)
  app.post('/api/ai/tutor', async (req: Request, res: Response) => {
    try {
      const {
        question,
        unitContext,
        noteText,
        history,
        attachment,
      } = req.body as {
        question?: string;
        unitContext?: string;
        noteText?: string;
        history?: ChatTurnInput[];
        attachment?: AttachmentInput | null;
      };

      const trimmedQuestion = (question ?? '').trim();
      if (!trimmedQuestion && !attachment && !noteText) {
        res.status(400).json({ error: 'Please ask a question or attach a study page.' });
        return;
      }

      const contextParts: string[] = [];
      if (unitContext && unitContext.trim()) {
        contextParts.push(`Current Course Context:\n${unitContext.trim().slice(0, 3000)}`);
      }
      if (noteText && noteText.trim()) {
        contextParts.push(`Student Note / Page Text:\n${noteText.trim().slice(0, 8000)}`);
      }

      const historyBlock = Array.isArray(history) && history.length > 0
        ? history
            .slice(-8)
            .map((m) => `${m.role === 'user' ? 'Student' : 'Gojo'}: ${String(m.content || '').slice(0, 2000)}`)
            .join('\n\n')
        : '';

      const promptText = [
        contextParts.join('\n\n'),
        historyBlock ? `Recent Conversation:\n${historyBlock}` : '',
        `Student Request:\n${trimmedQuestion || 'Explain this uploaded page clearly and point out key formulas and exam traps.'}`,
      ]
        .filter(Boolean)
        .join('\n\n---\n\n');

      const inputBlocks: Array<
        | { type: 'text'; text: string }
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'document'; mime_type: string; data: string }
      > = [];

      if (attachment && attachment.base64Data) {
        const mimeType = sanitizeMimeType(attachment.mimeType);
        const cleanData = attachment.base64Data.includes(',')
          ? attachment.base64Data.split(',')[1]
          : attachment.base64Data;
        if (mimeType === 'application/pdf') {
          inputBlocks.push({
            type: 'document',
            mime_type: 'application/pdf',
            data: cleanData,
          });
        } else {
          inputBlocks.push({
            type: 'image',
            mime_type: mimeType,
            data: cleanData,
          });
        }
      }

      inputBlocks.push({ type: 'text', text: promptText });

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: inputBlocks.length === 1 ? promptText : inputBlocks,
        system_instruction: GOJO_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from AI tutor.' });
        return;
      }

      res.json({ reply });
    } catch (error) {
      handleApiError(res, error, 'tutor');
    }
  });

  // 2. Analyze uploaded textbook page / slide / handwritten note / raw text
  app.post('/api/ai/analyze-page', async (req: Request, res: Response) => {
    try {
      const {
        title,
        rawText,
        attachment,
      } = req.body as {
        title?: string;
        rawText?: string;
        attachment?: AttachmentInput | null;
      };

      const cleanText = (rawText ?? '').trim();
      if (!cleanText && !attachment) {
        res.status(400).json({ error: 'Upload a page image/PDF or paste note text to analyze.' });
        return;
      }

      const prompt = `Analyze this student study page/note titled "${(title || 'Uploaded Note').slice(0, 120)}".
Extract structured study material mapped to the 4 Advanced ML course units:
- unit-1: Advanced ML Algorithms (SVM, CART/Decision Trees, Bagging, Extra Trees, Random Forests, GBM, XGBoost, LightGBM, CatBoost, Stacking/Blending/Voting)
- unit-2: Advanced Model Evaluation & Hyperparameter Tuning (ROC-AUC, PR-AUC, MCC, Lift & Gain, Stratified/Group/TimeSeries CV, Grid/Random/Bayesian/Optuna/Hyperopt, Early Stopping, AutoML, Permutation/SHAP/LIME)
- unit-3: Advanced Data Processing & Feature Engineering (Polynomial/Interaction, Log/Box-Cox, Target/Mean Encoding, Entity Embeddings, MICE/k-NN/missForest, Robust Z-Score/Winsorization/Isolation Forest/LOF, PCA/t-SNE/UMAP)
- unit-4: Feature Selection & Complex Data Transformations (Filter/Wrapper/Embedded, Higher-order/Quantile/Power transforms, Time-series lags/rolling/differencing, Plotly & Bokeh)
- general: If it spans multiple units or is general ML math.

Return concise, accurate, student-ready study notes. Put LaTeX formulas cleanly without surrounding double-dollar signs.
${cleanText ? `\nText content:\n${cleanText.slice(0, 12000)}` : ''}`;

      const inputBlocks: Array<
        | { type: 'text'; text: string }
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'document'; mime_type: string; data: string }
      > = [];

      if (attachment && attachment.base64Data) {
        const mimeType = sanitizeMimeType(attachment.mimeType);
        const cleanData = attachment.base64Data.includes(',')
          ? attachment.base64Data.split(',')[1]
          : attachment.base64Data;
        if (mimeType === 'application/pdf') {
          inputBlocks.push({
            type: 'document',
            mime_type: 'application/pdf',
            data: cleanData,
          });
        } else {
          inputBlocks.push({
            type: 'image',
            mime_type: mimeType,
            data: cleanData,
          });
        }
      }

      inputBlocks.push({ type: 'text', text: prompt });

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: inputBlocks.length === 1 ? prompt : inputBlocks,
        system_instruction: GOJO_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              suggestedTitle: { type: 'string' },
              unitId: { type: 'string', enum: ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'general'] },
              extractedText: { type: 'string' },
              summary: { type: 'string' },
              keyPoints: { type: 'array', items: { type: 'string' } },
              formulas: { type: 'array', items: { type: 'string' } },
              examTraps: { type: 'array', items: { type: 'string' } },
            },
            required: ['suggestedTitle', 'unitId', 'extractedText', 'summary', 'keyPoints', 'formulas', 'examTraps'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        suggestedTitle: string;
        unitId: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'general';
        extractedText: string;
        summary: string;
        keyPoints: string[];
        formulas: string[];
        examTraps: string[];
      }>(interaction.output_text, {
        suggestedTitle: title || 'Study Note',
        unitId: 'general',
        extractedText: cleanText.slice(0, 12000),
        summary: 'Unable to parse structured summary. Please retry.',
        keyPoints: [],
        formulas: [],
        examTraps: [],
      });

      res.json({
        suggestedTitle: String(parsed.suggestedTitle || title || 'Study Note').slice(0, 150),
        unitId: ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'general'].includes(parsed.unitId)
          ? parsed.unitId
          : 'general',
        extractedText: String(parsed.extractedText || cleanText || '').slice(0, 12000),
        summary: String(parsed.summary || '').slice(0, 3800),
        keyPoints: Array.isArray(parsed.keyPoints)
          ? parsed.keyPoints.slice(0, 10).map((s) => String(s).slice(0, 480))
          : [],
        formulas: Array.isArray(parsed.formulas)
          ? parsed.formulas.slice(0, 10).map((s) => String(s).slice(0, 480))
          : [],
        examTraps: Array.isArray(parsed.examTraps)
          ? parsed.examTraps.slice(0, 10).map((s) => String(s).slice(0, 480))
          : [],
      });
    } catch (error) {
      handleApiError(res, error, 'analyze-page');
    }
  });

  // 3. Generate practice MCQs from a topic or student notes
  app.post('/api/ai/generate-quiz', async (req: Request, res: Response) => {
    try {
      const {
        topicTitle,
        difficulty,
        count,
        noteText,
      } = req.body as {
        topicTitle?: string;
        difficulty?: 'foundations' | 'exam' | 'master';
        count?: number;
        noteText?: string;
      };

      const safeCount = Math.min(Math.max(Number(count) || 5, 3), 10);
      const safeDifficulty = difficulty === 'foundations' || difficulty === 'master' ? difficulty : 'exam';
      const prompt = `Generate exactly ${safeCount} high-quality multiple choice practice questions for an Advanced Machine Learning student.
Topic focus: ${(topicTitle || 'All 4 Course Units').slice(0, 300)}
Difficulty: ${safeDifficulty} (${safeDifficulty === 'foundations' ? 'core intuition and definitions' : safeDifficulty === 'exam' ? 'university exam depth, trade-offs, math reasoning, leakage traps' : 'advanced mathematical nuance, subtle algorithm comparisons, production edge cases'})
${noteText ? `\nGround the questions directly in these student notes:\n${noteText.slice(0, 8000)}` : ''}

Every question must have:
- a clear, unambiguous prompt
- 4 distinct options
- correctIndex (0 to 3)
- a crisp explanation written in Satoru Gojo's encouraging, razor-sharp teaching style explaining WHY the correct answer wins and why distractors fail.
- topicTag (short subtopic label like "Cost-Complexity Pruning" or "MCC").`;

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction: 'You are an expert Machine Learning exam author mentoring students with Satoru Gojo clarity and encouragement.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                correctIndex: { type: 'integer' },
                explanation: { type: 'string' },
                topicTag: { type: 'string' },
              },
              required: ['question', 'options', 'correctIndex', 'explanation', 'topicTag'],
            },
          },
        },
      });

      const rawList = parseJsonSafe<
        Array<{
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
          topicTag: string;
        }>
      >(interaction.output_text, []);

      const questions = rawList
        .filter((q) => q && typeof q.question === 'string' && Array.isArray(q.options) && q.options.length === 4)
        .slice(0, safeCount)
        .map((q, idx) => ({
          id: `ai-q-${Date.now()}-${idx}`,
          question: q.question,
          options: q.options.slice(0, 4).map(String),
          correctIndex: Math.min(Math.max(Number(q.correctIndex) || 0, 0), 3),
          explanation: String(q.explanation || ''),
          topicTag: String(q.topicTag || topicTitle || 'Advanced ML'),
        }));

      if (questions.length === 0) {
        res.status(502).json({ error: 'Could not generate valid practice questions. Please try again.' });
        return;
      }

      res.json({ questions });
    } catch (error) {
      handleApiError(res, error, 'generate-quiz');
    }
  });

  // 4. Generate flashcards from topic or uploaded note
  app.post('/api/ai/flashcards', async (req: Request, res: Response) => {
    try {
      const { topicTitle, noteText, count } = req.body as {
        topicTitle?: string;
        noteText?: string;
        count?: number;
      };
      const safeCount = Math.min(Math.max(Number(count) || 6, 3), 10);

      const prompt = `Create ${safeCount} crisp active-recall flashcards for Advanced Machine Learning.
Topic: ${(topicTitle || 'Advanced ML').slice(0, 200)}
${noteText ? `\nBased directly on these notes:\n${noteText.slice(0, 8000)}` : ''}
Keep fronts concise (a sharp question or prompt) and backs thorough yet compact (formula + intuition + trap).`;

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction: 'You craft memorable, mathematically accurate active-recall flashcards for ML students.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                front: { type: 'string' },
                back: { type: 'string' },
              },
              required: ['front', 'back'],
            },
          },
        },
      });

      const cards = parseJsonSafe<Array<{ front: string; back: string }>>(interaction.output_text, [])
        .filter((c) => c && typeof c.front === 'string' && typeof c.back === 'string')
        .slice(0, safeCount)
        .map((c) => ({
          front: c.front.slice(0, 580),
          back: c.back.slice(0, 1500),
        }));

      res.json({ cards });
    } catch (error) {
      handleApiError(res, error, 'flashcards');
    }
  });

  // Mount Vite middleware in dev, static dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const srcAssets = path.resolve(__dirname, 'src/assets');
    if (fs.existsSync(srcAssets)) {
      app.use('/src/assets', express.static(srcAssets));
    }
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Limitless ML server running on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
