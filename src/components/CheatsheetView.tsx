import { Search, Copy, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { COURSE_UNITS } from '../data/curriculum';
import { CODE_RECIPES, FORMULA_VAULT } from '../data/practiceBank';
import { GOJO_ASSETS } from '../lib/assets';
import { GojoImage } from './GojoImage';
import { MathBlock } from './MathBlock';
import type { UnitId } from '../types';

export function CheatsheetView() {
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState<'all' | UnitId>('all');
  const [section, setSection] = useState<'formulas' | 'code'>('formulas');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const q = search.trim().toLowerCase();

  const formulas = FORMULA_VAULT.filter((f) => {
    const unitOk = unitFilter === 'all' || f.unitId === unitFilter;
    const textOk =
      !q ||
      f.title.toLowerCase().includes(q) ||
      f.explanation.toLowerCase().includes(q) ||
      f.whenToUse.toLowerCase().includes(q);
    return unitOk && textOk;
  });

  const recipes = CODE_RECIPES.filter((r) => {
    const unitOk = unitFilter === 'all' || r.unitId === unitFilter;
    const textOk =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.library.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q);
    return unitOk && textOk;
  });

  const copyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-8 pb-16 animate-soft-reveal">
      <section className="relative overflow-hidden rounded-2xl border border-[#192540] bg-[#0B1224] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
        <GojoImage
          src={GOJO_ASSETS.unit1}
          alt="Formula and Code Vault"
          className="w-24 h-20 rounded-xl object-cover object-top shrink-0 border border-sky-400/30 hidden sm:block"
        />
        <div className="flex-1">
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-slate-50">
            Formula & Code Cheatsheet
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Quick exam-day lookup for every key equation, intuition rule, and Python recipe across Units 1–4.
          </p>
        </div>
      </section>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search equations, SHAP, Box-Cox, Bokeh..."
            className="w-full bg-[#0B1224] border border-[#223154] rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value as typeof unitFilter)}
            className="bg-[#0B1224] border border-[#223154] rounded-lg px-3 py-2 text-xs text-slate-200"
          >
            <option value="all">All Units</option>
            {COURSE_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                Unit {u.number}: {u.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-[#060913] border border-[#1B2846] rounded-lg">
            <button
              type="button"
              onClick={() => setSection('formulas')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                section === 'formulas' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Formulas ({formulas.length})
            </button>
            <button
              type="button"
              onClick={() => setSection('code')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                section === 'code' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Python Recipes ({recipes.length})
            </button>
          </div>
        </div>
      </div>

      {section === 'formulas' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {formulas.map((f) => {
            const unitNum = COURSE_UNITS.find((u) => u.id === f.unitId)?.number;
            return (
              <article
                key={f.id}
                className="bg-[#0B1224] border border-[#192540] rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-sm font-semibold text-slate-50">
                    {f.title}
                  </h2>
                  <span className="text-[11px] text-slate-500 shrink-0">
                    Unit {unitNum}
                  </span>
                </div>
                <div className="bg-[#060913] border border-[#162038] rounded-lg px-4 py-3 overflow-x-auto">
                  <MathBlock latex={f.latex} display />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{f.explanation}</p>
                <p className="text-[11px] text-sky-300/90 mt-auto">
                  Use when: {f.whenToUse}
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {recipes.map((r) => {
            const unitNum = COURSE_UNITS.find((u) => u.id === r.unitId)?.number;
            return (
              <article
                key={r.id}
                className="bg-[#0B1224] border border-[#192540] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#162038]">
                  <div>
                    <div className="text-[11px] text-sky-300">
                      Unit {unitNum} · {r.library}
                    </div>
                    <h2 className="font-display text-sm font-semibold text-slate-50">
                      {r.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyCode(r.id, r.code)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#101A30] border border-[#223154] text-[11px] text-slate-200 hover:border-sky-400/60 cursor-pointer"
                  >
                    {copiedId === r.id ? (
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === r.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="p-4 bg-[#060913] text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed flex-1">
                  <code>{r.code}</code>
                </pre>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
