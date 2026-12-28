import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';

interface LabProps {
  labType:
    | 'svm-trees'
    | 'evaluation-cv'
    | 'processing-outliers'
    | 'selection-timeseries'
    | 'plotly-bokeh';
}

export function InteractiveLab({ labType }: LabProps) {
  switch (labType) {
    case 'svm-trees':
      return <SvmAndPruningLab />;
    case 'evaluation-cv':
      return <EvaluationAndCvLab />;
    case 'processing-outliers':
      return <ProcessingAndOutliersLab />;
    case 'selection-timeseries':
      return <SelectionAndTimeSeriesLab />;
    case 'plotly-bokeh':
      return <PlotlyBokehSandbox />;
  }
}

// ── Unit 1 Lab: Soft-Margin C & CART Cost-Complexity Pruning ──
function SvmAndPruningLab() {
  const [mode, setMode] = useState<'svm' | 'pruning'>('svm');
  const [logC, setLogC] = useState(0); // 10^logC from 0.01 to 100
  const [alpha, setAlpha] = useState(0.018);

  const cValue = Math.pow(10, logC);
  const marginWidth = Math.max(0.22, Math.min(2.4, 1.35 / Math.pow(cValue, 0.28)));
  const supportVectors = Math.round(Math.max(4, Math.min(26, 18 - logC * 5.2)));

  const svmData = useMemo(() => {
    const pts: Array<{ x: number; y: number; cls: 'pos' | 'neg' }> = [
      { x: 1.2, y: 2.8, cls: 'pos' }, { x: 1.8, y: 3.4, cls: 'pos' }, { x: 2.2, y: 2.9, cls: 'pos' },
      { x: 2.6, y: 4.1, cls: 'pos' }, { x: 3.0, y: 3.6, cls: 'pos' }, { x: 3.4, y: 4.5, cls: 'pos' },
      { x: 2.1, y: 2.2, cls: 'pos' }, { x: 3.8, y: 3.9, cls: 'pos' }, { x: 1.5, y: 3.9, cls: 'pos' },
      { x: 2.8, y: 2.5, cls: 'neg' }, { x: 3.2, y: 1.7, cls: 'neg' }, { x: 3.7, y: 2.2, cls: 'neg' },
      { x: 2.4, y: 1.4, cls: 'neg' }, { x: 1.8, y: 1.6, cls: 'neg' }, { x: 4.1, y: 2.7, cls: 'neg' },
      { x: 4.3, y: 1.9, cls: 'neg' }, { x: 1.4, y: 1.1, cls: 'neg' }, { x: 3.5, y: 1.1, cls: 'neg' },
    ];
    return pts;
  }, []);

  const boundaryLine = useMemo(() => {
    const slope = 0.65;
    const intercept = 0.85;
    return [0.8, 4.6].map((x) => ({
      x,
      mid: slope * x + intercept,
      upper: slope * x + intercept + marginWidth * 0.55,
      lower: slope * x + intercept - marginWidth * 0.55,
    }));
  }, [marginWidth]);

  const pruningCurve = useMemo(() => {
    const alphas = [0, 0.005, 0.01, 0.015, 0.02, 0.025, 0.032, 0.04, 0.05];
    return alphas.map((a) => {
      const leaves = Math.max(1, Math.round(28 * Math.exp(-a * 62)));
      const trainAcc = Number((99.2 - Math.pow(a * 19, 1.45) * 4.5).toFixed(1));
      const valAcc = Number((80.5 + 11.4 * Math.exp(-Math.pow((a - 0.018) / 0.024, 2))).toFixed(1));
      return { alpha: a.toFixed(3), leaves, trainAcc: Math.max(58, trainAcc), valAcc: Math.max(58, valAcc) };
    });
  }, []);

  const selectedPruning = useMemo(() => {
    const leaves = Math.max(1, Math.round(28 * Math.exp(-alpha * 62)));
    const valAcc = (80.5 + 11.4 * Math.exp(-Math.pow((alpha - 0.018) / 0.024, 2))).toFixed(1);
    const regime = alpha < 0.01 ? 'Overfitting (High Variance)' : alpha > 0.03 ? 'Underfitting (High Bias)' : 'Balanced Sweet Spot';
    return { leaves, valAcc, regime };
  }, [alpha]);

  return (
    <div className="bg-[#0B1224] border border-[#1B2846] rounded-xl p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-50">
            Interactive Lab: Soft-Margin & Tree Pruning
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Drag sliders to inspect bias–variance geometry directly.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#060913] border border-[#1B2846] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('svm')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'svm' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SVM Margin (C)
          </button>
          <button
            type="button"
            onClick={() => setMode('pruning')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'pruning' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            CART ccp_alpha
          </button>
        </div>
      </div>

      {mode === 'svm' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 h-[270px] bg-[#060913] border border-[#162038] rounded-lg p-3">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, bottom: 10, left: -12 }}>
                <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" domain={[0.8, 4.6]} stroke="#64748b" fontSize={11} />
                <YAxis type="number" dataKey="y" domain={[0.5, 5]} stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
                />
                <Scatter name="Class +1" data={svmData.filter((d) => d.cls === 'pos')} fill="#38bdf8" />
                <Scatter name="Class -1" data={svmData.filter((d) => d.cls === 'neg')} fill="#a78bfa" />
                <Line
                  data={boundaryLine}
                  type="linear"
                  dataKey="mid"
                  stroke="#f8fafc"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                  name="Hyperplane"
                />
                <Line
                  data={boundaryLine}
                  type="linear"
                  dataKey="upper"
                  stroke="#38bdf8"
                  strokeDasharray="4 4"
                  dot={false}
                  isAnimationActive={false}
                  name="+Margin"
                />
                <Line
                  data={boundaryLine}
                  type="linear"
                  dataKey="lower"
                  stroke="#a78bfa"
                  strokeDasharray="4 4"
                  dot={false}
                  isAnimationActive={false}
                  name="-Margin"
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Penalty C (log scale)</span>
                <span className="font-mono text-sky-300 tabular-nums">{cValue.toFixed(cValue < 1 ? 2 : 1)}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={logC}
                onChange={(e) => setLogC(Number(e.target.value))}
                className="limitless-slider"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>0.01 (Wide)</span>
                <span>100 (Strict)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#1B2846]">
              <div>
                <div className="text-slate-400">Margin Street Width</div>
                <div className="font-mono text-lg text-slate-50 tabular-nums mt-0.5">
                  {marginWidth.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Est. Support Vectors</div>
                <div className="font-mono text-lg text-sky-300 tabular-nums mt-0.5">
                  {supportVectors}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {logC < -0.5
                ? 'Small C accepts violations to keep a wide, smooth margin—stronger regularization.'
                : logC > 0.7
                ? 'Large C shrinks the margin harshly around overlapping points—higher variance / overfit risk.'
                : 'Moderate C balances clean margin width against tolerable slack errors.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 h-[270px] bg-[#060913] border border-[#162038] rounded-lg p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pruningCurve} margin={{ top: 10, right: 16, bottom: 10, left: -12 }}>
                <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
                <XAxis dataKey="alpha" stroke="#64748b" fontSize={11} />
                <YAxis domain={[55, 100]} stroke="#64748b" fontSize={11} unit="%" />
                <Tooltip
                  contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
                />
                <ReferenceLine x={alpha.toFixed(3)} stroke="#38bdf8" strokeDasharray="3 3" />
                <Line type="monotone" dataKey="trainAcc" name="Train Acc %" stroke="#94a3b8" strokeWidth={2} />
                <Line type="monotone" dataKey="valAcc" name="Validation Acc %" stroke="#38bdf8" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-4 space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Cost-Complexity alpha</span>
                <span className="font-mono text-sky-300 tabular-nums">{alpha.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.05}
                step={0.005}
                value={alpha}
                onChange={(e) => setAlpha(Number(e.target.value))}
                className="limitless-slider"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#1B2846]">
              <div>
                <div className="text-slate-400">Remaining Leaves</div>
                <div className="font-mono text-lg text-slate-50 tabular-nums mt-0.5">
                  {selectedPruning.leaves}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Validation Acc</div>
                <div className="font-mono text-lg text-sky-300 tabular-nums mt-0.5">
                  {selectedPruning.valAcc}%
                </div>
              </div>
            </div>
            <div className="text-xs font-medium text-sky-200">{selectedPruning.regime}</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Unit 2 Lab: Imbalanced Thresholds (MCC / Precision / Recall) & CV Splits ──
function EvaluationAndCvLab() {
  const [mode, setMode] = useState<'metrics' | 'cv'>('metrics');
  const [threshold, setThreshold] = useState(0.5);
  const [cvStrategy, setCvStrategy] = useState<'stratified' | 'group' | 'timeseries'>('stratified');

  // Imbalanced dataset simulation: 100 positives, 900 negatives
  const scores = useMemo(() => {
    const P = 100;
    const N = 900;
    // Smooth logistic separation model
    const tpr = Math.max(0.01, Math.min(0.99, 1 / (1 + Math.exp((threshold - 0.56) * 7.8))));
    const fpr = Math.max(0.005, Math.min(0.98, 1 / (1 + Math.exp((threshold - 0.24) * 9.0))));
    const TP = Math.round(P * tpr);
    const FN = P - TP;
    const FP = Math.round(N * fpr);
    const TN = N - FP;
    const prec = TP + FP > 0 ? TP / (TP + FP) : 0;
    const rec = TP / P;
    const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;
    const denom = Math.sqrt((TP + FP) * (TP + FN) * (TN + FP) * (TN + FN));
    const mcc = denom > 0 ? (TP * TN - FP * FN) / denom : 0;
    const acc = (TP + TN) / (P + N);
    const lift = prec / 0.1;
    return { TP, FN, FP, TN, prec, rec, f1, mcc, acc, lift, fpr };
  }, [threshold]);

  const rocPrData = useMemo(() => {
    const pts = [];
    for (let t = 0.05; t <= 0.95; t += 0.05) {
      const tpr = 1 / (1 + Math.exp((t - 0.56) * 7.8));
      const fpr = 1 / (1 + Math.exp((t - 0.24) * 9.0));
      const tp = 100 * tpr;
      const fp = 900 * fpr;
      const precision = tp / (tp + fp);
      pts.push({
        t: Number(t.toFixed(2)),
        fpr: Number((fpr * 100).toFixed(1)),
        tpr: Number((tpr * 100).toFixed(1)),
        precision: Number((precision * 100).toFixed(1)),
      });
    }
    return pts;
  }, []);

  const cvFolds = [0, 1, 2, 3, 4];
  const slots = Array.from({ length: 10 }, (_, i) => i);

  return (
    <div className="bg-[#0B1224] border border-[#1B2846] rounded-xl p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-50">
            Interactive Lab: Imbalanced Metrics & CV Splits
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            10% positive prevalence (100 positives · 900 negatives). Notice how Accuracy deceives!
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#060913] border border-[#1B2846] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('metrics')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'metrics' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Threshold & MCC
          </button>
          <button
            type="button"
            onClick={() => setMode('cv')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'cv' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            CV Splitter Visual
          </button>
        </div>
      </div>

      {mode === 'metrics' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 h-[250px] bg-[#060913] border border-[#162038] rounded-lg p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rocPrData} margin={{ top: 10, right: 16, bottom: 10, left: -12 }}>
                  <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
                  <XAxis dataKey="t" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
                  />
                  <ReferenceLine x={Number(threshold.toFixed(2))} stroke="#f8fafc" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="tpr" name="Recall (TPR) %" stroke="#38bdf8" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="precision" name="Precision %" stroke="#a78bfa" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="fpr" name="FPR %" stroke="#64748b" strokeWidth={1.8} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">Decision Threshold</span>
                  <span className="font-mono text-sky-300 tabular-nums">{threshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.05}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="limitless-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center font-mono text-xs">
                <div className="bg-[#060913] border border-[#1B2846] rounded-lg py-2.5">
                  <div className="text-slate-500 text-[11px]">TP</div>
                  <div className="text-sky-300 text-base font-semibold tabular-nums">{scores.TP}</div>
                </div>
                <div className="bg-[#060913] border border-[#1B2846] rounded-lg py-2.5">
                  <div className="text-slate-500 text-[11px]">FP</div>
                  <div className="text-amber-300 text-base font-semibold tabular-nums">{scores.FP}</div>
                </div>
                <div className="bg-[#060913] border border-[#1B2846] rounded-lg py-2.5">
                  <div className="text-slate-500 text-[11px]">FN</div>
                  <div className="text-rose-300 text-base font-semibold tabular-nums">{scores.FN}</div>
                </div>
                <div className="bg-[#060913] border border-[#1B2846] rounded-lg py-2.5">
                  <div className="text-slate-500 text-[11px]">TN</div>
                  <div className="text-slate-200 text-base font-semibold tabular-nums">{scores.TN}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-[#1B2846]">
            {[
              { label: 'Accuracy', value: `${(scores.acc * 100).toFixed(1)}%`, note: 'Misleading' },
              { label: 'Precision', value: `${(scores.prec * 100).toFixed(1)}%`, note: 'TP / (TP+FP)' },
              { label: 'Recall', value: `${(scores.rec * 100).toFixed(1)}%`, note: 'TP / (TP+FN)' },
              { label: 'MCC', value: scores.mcc.toFixed(3), note: 'Balanced [-1,1]' },
              { label: 'Lift', value: `${scores.lift.toFixed(2)}x`, note: 'vs 10% base' },
            ].map((m) => (
              <div key={m.label}>
                <div className="text-[11px] text-slate-400">{m.label}</div>
                <div className="font-mono text-lg font-semibold text-slate-50 tabular-nums mt-0.5">
                  {m.value}
                </div>
                <div className="text-[11px] text-slate-500">{m.note}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'stratified', label: 'Stratified K-Fold' },
              { id: 'group', label: 'Group K-Fold (by Entity)' },
              { id: 'timeseries', label: 'Time Series Split + Gap' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCvStrategy(opt.id as typeof cvStrategy)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  cvStrategy === opt.id
                    ? 'bg-sky-400/15 border-sky-400 text-sky-200'
                    : 'bg-[#060913] border-[#1B2846] text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 bg-[#060913] border border-[#162038] rounded-lg p-4">
            {cvFolds.map((fold) => (
              <div key={fold} className="flex items-center gap-3">
                <span className="font-mono text-xs text-slate-400 w-14 shrink-0">
                  Fold {fold + 1}
                </span>
                <div className="grid grid-cols-10 gap-1.5 flex-1">
                  {slots.map((slot) => {
                    let role: 'train' | 'val' | 'unused' | 'gap' = 'train';
                    if (cvStrategy === 'stratified') {
                      role = Math.floor(slot / 2) === fold ? 'val' : 'train';
                    } else if (cvStrategy === 'group') {
                      role = Math.floor(slot / 2) === fold ? 'val' : 'train';
                    } else {
                      const valIdx = fold + 5;
                      if (slot === valIdx) role = 'val';
                      else if (slot === valIdx - 1) role = 'gap';
                      else if (slot > valIdx) role = 'unused';
                      else role = 'train';
                    }
                    const color =
                      role === 'val'
                        ? 'bg-sky-400 text-slate-950'
                        : role === 'gap'
                        ? 'bg-amber-400/40 text-amber-200'
                        : role === 'unused'
                        ? 'bg-[#0F172A] text-slate-600'
                        : 'bg-[#1D2D4E] text-slate-300';
                    const text =
                      cvStrategy === 'group'
                        ? `G${Math.floor(slot / 2) + 1}`
                        : role === 'val'
                        ? 'VAL'
                        : role === 'gap'
                        ? 'GAP'
                        : role === 'unused'
                        ? '·'
                        : 'TR';
                    return (
                      <div
                        key={slot}
                        className={`h-7 rounded text-[10px] font-mono flex items-center justify-center ${color}`}
                      >
                        {text}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-300">
            {cvStrategy === 'stratified'
              ? 'Each fold preserves identical class proportions across Train (TR) and Validation (VAL).'
              : cvStrategy === 'group'
              ? 'Every row from the same group (G1..G5) stays strictly together so unseen entities are tested fairly.'
              : 'Strictly causal expanding window: past trains, 1-step embargo GAP blocks lag leakage, future validates.'}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Unit 3 Lab: Box-Cox Lambda & Robust Z-Score / Winsorization ──
function ProcessingAndOutliersLab() {
  const [lambda, setLambda] = useState(0);
  const [madThresh, setMadThresh] = useState(3.5);
  const [winsorize, setWinsorize] = useState(false);

  const rawValues = useMemo(
    () => [2, 3, 3.5, 4, 4.2, 5, 5.5, 6, 6.5, 7, 8, 9, 10, 12, 15, 22, 35, 68, 95],
    []
  );

  const stats = useMemo(() => {
    const transformed = rawValues.map((v) =>
      Math.abs(lambda) < 0.05 ? Math.log(v) : (Math.pow(v, lambda) - 1) / lambda
    );
    const min = Math.min(...transformed);
    const max = Math.max(...transformed);
    const binCount = 6;
    const width = (max - min) / binCount || 1;
    const bins = Array.from({ length: binCount }, (_, i) => ({
      bucket: (min + i * width).toFixed(1),
      count: 0,
    }));
    transformed.forEach((x) => {
      const idx = Math.min(binCount - 1, Math.floor((x - min) / width));
      bins[idx].count += 1;
    });

    const sorted = [...rawValues].sort((a, b) => a - b);
    const med = sorted[Math.floor(sorted.length / 2)];
    const absDev = sorted.map((v) => Math.abs(v - med)).sort((a, b) => a - b);
    const mad = absDev[Math.floor(absDev.length / 2)] || 1;
    const hiCap = sorted[Math.floor(sorted.length * 0.89)];

    const points = rawValues.map((v, i) => {
      const m = Math.abs((0.6745 * (v - med)) / mad);
      const isOutlier = m > madThresh;
      return {
        idx: i + 1,
        value: winsorize && v > hiCap ? hiCap : v,
        robustZ: Number(m.toFixed(2)),
        isOutlier,
      };
    });

    const outlierCount = points.filter((p) => p.isOutlier).length;
    return { bins, points, med, mad, outlierCount, hiCap };
  }, [rawValues, lambda, madThresh, winsorize]);

  return (
    <div className="bg-[#0B1224] border border-[#1B2846] rounded-xl p-5 md:p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Box-Cox */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-display text-sm font-semibold text-slate-50">
              Box-Cox Power Transform
            </h4>
            <span className="font-mono text-xs text-sky-300 tabular-nums">
              λ = {lambda.toFixed(2)} {Math.abs(lambda) < 0.05 ? '(ln x)' : ''}
            </span>
          </div>
          <input
            type="range"
            min={-0.5}
            max={1.5}
            step={0.05}
            value={lambda}
            onChange={(e) => setLambda(Number(e.target.value))}
            className="limitless-slider"
          />
          <div className="h-[190px] bg-[#060913] border border-[#162038] rounded-lg p-2.5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.bins}>
                <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
                <XAxis dataKey="bucket" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400">
            At λ = 1 the raw skew remains extreme. Lowering λ toward 0 pulls long right tails into symmetry.
          </p>
        </div>

        {/* Robust Z-score & Winsorization */}
        <div className="space-y-3">
          <div className="flex justify-between items-center gap-2">
            <h4 className="font-display text-sm font-semibold text-slate-50">
              Robust Z-Score & Winsorization
            </h4>
            <button
              type="button"
              onClick={() => setWinsorize((w) => !w)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                winsorize
                  ? 'bg-sky-400 text-slate-950 border-sky-400'
                  : 'bg-[#060913] text-slate-300 border-[#223154]'
              }`}
            >
              {winsorize ? 'Winsorized ON' : 'Clip Tails'}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-slate-400 whitespace-nowrap">
              |M_i| cutoff: <span className="font-mono text-sky-300 tabular-nums">{madThresh.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={1.5}
              max={6}
              step={0.5}
              value={madThresh}
              onChange={(e) => setMadThresh(Number(e.target.value))}
              className="limitless-slider"
            />
          </div>
          <div className="h-[190px] bg-[#060913] border border-[#162038] rounded-lg p-2.5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.points}>
                <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
                <XAxis dataKey="idx" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                  {stats.points.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.isOutlier ? (winsorize ? '#34d399' : '#f43f5e') : '#818cf8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400 tabular-nums">
            Median={stats.med} · MAD={stats.mad} · Flagged outliers={stats.outlierCount}
            {winsorize ? ` · Capped at ${stats.hiCap}` : ''}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Unit 4 Lab: ElasticNet Shrinkage & Time-Series Transforms ──
function SelectionAndTimeSeriesLab() {
  const [mode, setMode] = useState<'elastic' | 'ts'>('elastic');
  const [alphaReg, setAlphaReg] = useState(0.35);
  const [l1Ratio, setL1Ratio] = useState(0.7);
  const [tsView, setTsView] = useState<'raw' | 'rolling' | 'diff'>('rolling');

  const coeffs = useMemo(() => {
    const base = [
      { name: 'lag_7', w: 2.8 },
      { name: 'target_enc', w: 2.1 },
      { name: 'ratio_x1x2', w: 1.45 },
      { name: 'age_boxcox', w: 0.9 },
      { name: 'noise_a', w: 0.48 },
      { name: 'noise_b', w: 0.25 },
    ];
    return base.map((b) => {
      const l1Pen = alphaReg * l1Ratio * 2.2;
      const l2Denom = 1 + alphaReg * (1 - l1Ratio) * 3.0;
      const shrunk = Math.max(0, (b.w - l1Pen) / l2Denom);
      return { name: b.name, coef: Number(shrunk.toFixed(3)), zeroed: shrunk === 0 };
    });
  }, [alphaReg, l1Ratio]);

  const seriesData = useMemo(() => {
    const vals = [100, 108, 104, 114, 119, 115, 128, 134, 129, 141, 148, 144, 157, 163];
    return vals.map((y, i) => {
      const prev = i >= 1 ? vals[i - 1] : y;
      const lagSlice = vals.slice(Math.max(0, i - 3), i);
      const roll3 = lagSlice.length ? lagSlice.reduce((a, b) => a + b, 0) / lagSlice.length : y;
      return {
        t: `D${i + 1}`,
        raw: y,
        roll3: Number(roll3.toFixed(1)),
        diff1: i === 0 ? 0 : y - prev,
      };
    });
  }, []);

  return (
    <div className="bg-[#0B1224] border border-[#1B2846] rounded-xl p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h4 className="font-display text-base font-semibold text-slate-50">
          Interactive Lab: Feature Shrinkage & Time-Series
        </h4>
        <div className="flex items-center gap-1 p-1 bg-[#060913] border border-[#1B2846] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('elastic')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'elastic' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ElasticNet (L1/L2)
          </button>
          <button
            type="button"
            onClick={() => setMode('ts')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'ts' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Lag / Rolling / Diff
          </button>
        </div>
      </div>

      {mode === 'elastic' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 h-[240px] bg-[#060913] border border-[#162038] rounded-lg p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coeffs} layout="vertical" margin={{ left: 20, right: 16 }}>
                <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 3]} stroke="#64748b" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={78} />
                <Tooltip
                  contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="coef" name="|Weight|" radius={[0, 4, 4, 0]}>
                  {coeffs.map((c, idx) => (
                    <Cell key={idx} fill={c.zeroed ? '#334155' : '#38bdf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-4 space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Strength (alpha)</span>
                <span className="font-mono text-sky-300 tabular-nums">{alphaReg.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={alphaReg}
                onChange={(e) => setAlphaReg(Number(e.target.value))}
                className="limitless-slider"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">L1 Ratio (rho)</span>
                <span className="font-mono text-violet-300 tabular-nums">
                  {l1Ratio.toFixed(2)} {l1Ratio === 1 ? '(Lasso)' : l1Ratio === 0 ? '(Ridge)' : ''}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={l1Ratio}
                onChange={(e) => setL1Ratio(Number(e.target.value))}
                className="limitless-slider"
              />
            </div>
            <p className="text-xs text-slate-300 tabular-nums">
              Eliminated (exact zero):{' '}
              <span className="text-sky-300 font-mono">
                {coeffs.filter((c) => c.zeroed).length}/{coeffs.length}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'raw', label: 'Raw Series (Non-Stationary Trend)' },
              { id: 'rolling', label: 'Shifted 3-Day Rolling Mean' },
              { id: 'diff', label: '1st-Order Diff (Δy_t)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTsView(opt.id as typeof tsView)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  tsView === opt.id
                    ? 'bg-sky-400/15 border-sky-400 text-sky-200'
                    : 'bg-[#060913] border-[#1B2846] text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="h-[240px] bg-[#060913] border border-[#162038] rounded-lg p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={seriesData} margin={{ top: 10, right: 16, bottom: 5, left: -12 }}>
                <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
                <XAxis dataKey="t" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
                />
                {tsView !== 'diff' && (
                  <Line type="monotone" dataKey="raw" name="y_t" stroke="#94a3b8" strokeWidth={2} />
                )}
                {tsView === 'rolling' && (
                  <Line type="monotone" dataKey="roll3" name="Shifted Roll(3)" stroke="#38bdf8" strokeWidth={2.5} />
                )}
                {tsView === 'diff' && (
                  <>
                    <ReferenceLine y={0} stroke="#475569" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="diff1" name="Δy_t = y_t - y_{t-1}" stroke="#34d399" strokeWidth={2.5} />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Unit 4 Lab 2: Plotly / Bokeh Interactive Linked Filter Sandbox ──
function PlotlyBokehSandbox() {
  const [selectedCluster, setSelectedCluster] = useState<'All' | 'A' | 'B' | 'C'>('All');

  const points = useMemo(
    () => [
      { id: 1, x: 1.2, y: 2.1, resid: 0.14, cluster: 'A' }, { id: 2, x: 1.7, y: 2.6, resid: -0.09, cluster: 'A' },
      { id: 3, x: 2.0, y: 2.2, resid: 0.06, cluster: 'A' }, { id: 4, x: 1.4, y: 1.8, resid: 0.21, cluster: 'A' },
      { id: 5, x: 3.1, y: 4.1, resid: -0.22, cluster: 'B' }, { id: 6, x: 3.4, y: 4.5, resid: 0.11, cluster: 'B' },
      { id: 7, x: 3.8, y: 3.9, resid: 0.04, cluster: 'B' }, { id: 8, x: 3.6, y: 4.7, resid: -0.15, cluster: 'B' },
      { id: 9, x: 5.0, y: 1.9, resid: 0.31, cluster: 'C' }, { id: 10, x: 5.4, y: 2.4, resid: -0.19, cluster: 'C' },
      { id: 11, x: 5.8, y: 1.6, resid: 0.09, cluster: 'C' }, { id: 12, x: 5.2, y: 2.1, resid: -0.05, cluster: 'C' },
    ],
    []
  );

  const activePoints = selectedCluster === 'All' ? points : points.filter((p) => p.cluster === selectedCluster);

  return (
    <div className="bg-[#0B1224] border border-[#1B2846] rounded-xl p-5 md:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-50">
            Interactive Linked Dashboard Preview
          </h4>
          <p className="text-xs text-slate-400">
            Select a cluster to watch linked residual diagnostics update simultaneously (just like Bokeh ColumnDataSource).
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#060913] border border-[#1B2846] rounded-lg">
          {(['All', 'A', 'B', 'C'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCluster(c)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                selectedCluster === c ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {c === 'All' ? 'All' : `Cluster ${c}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-[220px] bg-[#060913] border border-[#162038] rounded-lg p-3">
          <div className="text-[11px] text-slate-400 mb-1">UMAP Projection</div>
          <ResponsiveContainer width="100%" height="90%">
            <ScatterChart>
              <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
              <XAxis type="number" dataKey="x" domain={[0.5, 6.5]} stroke="#64748b" fontSize={10} />
              <YAxis type="number" dataKey="y" domain={[1, 5.2]} stroke="#64748b" fontSize={10} />
              <Tooltip
                contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
              />
              <Scatter data={activePoints} name="Samples">
                {activePoints.map((p) => (
                  <Cell
                    key={p.id}
                    fill={p.cluster === 'A' ? '#38bdf8' : p.cluster === 'B' ? '#a78bfa' : '#34d399'}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="h-[220px] bg-[#060913] border border-[#162038] rounded-lg p-3">
          <div className="text-[11px] text-slate-400 mb-1">Linked Residuals (Same Source)</div>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={activePoints}>
              <CartesianGrid stroke="#162038" strokeDasharray="3 3" />
              <XAxis dataKey="id" stroke="#64748b" fontSize={10} />
              <YAxis domain={[-0.4, 0.4]} stroke="#64748b" fontSize={10} />
              <ReferenceLine y={0} stroke="#475569" />
              <Tooltip
                contentStyle={{ background: '#0D1426', border: '1px solid #223154', borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="resid" name="Residual">
                {activePoints.map((p) => (
                  <Cell
                    key={p.id}
                    fill={p.cluster === 'A' ? '#38bdf8' : p.cluster === 'B' ? '#a78bfa' : '#34d399'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
