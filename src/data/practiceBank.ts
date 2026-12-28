import type {
  QuizQuestion,
  FlashcardItem,
  FormulaReference,
  CodeRecipe,
} from '../types';

export const CURATED_QUIZ_BANK: QuizQuestion[] = [
  // Unit 1
  {
    id: 'q-u1-1',
    unitId: 'unit-1',
    difficulty: 'foundations',
    topicTag: 'SVM Soft-Margin',
    question: 'In a soft-margin SVM, what happens when you dramatically INCREASE the hyperparameter C?',
    options: [
      'Regularization gets stronger and the margin becomes wider.',
      'Margin violations are penalized more heavily, producing a narrower margin with higher overfitting risk.',
      'The RBF kernel turns into a linear kernel automatically.',
      'All training points become support vectors regardless of location.',
    ],
    correctIndex: 1,
    explanation:
      'C multiplies the slack penalty sum(xi_i). Larger C refuses misclassifications inside the margin, tightening the boundary and raising variance (overfitting). Think of C as inverse regularization.',
  },
  {
    id: 'q-u1-2',
    unitId: 'unit-1',
    difficulty: 'exam',
    topicTag: 'Decision Trees',
    question: 'In CART cost-complexity pruning R_alpha(T) = R(T) + alpha * |T|, what happens as alpha increases?',
    options: [
      'The tree grows deeper and creates more pure single-sample leaves.',
      'Gini impurity automatically switches to Entropy.',
      'Adding extra leaves becomes more expensive, so weak branches are pruned back toward the root.',
      'Feature scaling becomes mandatory for valid splits.',
    ],
    correctIndex: 2,
    explanation:
      'Because |T| counts the number of leaves, raising alpha increases the penalty per leaf. Subtrees whose error reduction does not beat alpha get collapsed.',
  },
  {
    id: 'q-u1-3',
    unitId: 'unit-1',
    difficulty: 'exam',
    topicTag: 'Random Forests',
    question: 'Approximately what percentage of training rows remain Out-of-Bag (OOB) for a given tree in a large bootstrap sample?',
    options: ['10.0%', '25.0%', '36.8%', '63.2%'],
    correctIndex: 2,
    explanation:
      'The probability a sample is missed across n draws with replacement is (1 - 1/n)^n, which converges to 1/e ≈ 36.8%. The remaining ~63.2% are in-bag.',
  },
  {
    id: 'q-u1-4',
    unitId: 'unit-1',
    difficulty: 'master',
    topicTag: 'Gradient Boosting',
    question: 'Which statement accurately distinguishes LightGBM and CatBoost?',
    options: [
      'LightGBM uses symmetric oblivious trees while CatBoost grows leaf-wise.',
      'LightGBM grows trees leaf-wise (best-first) with GOSS/EFB; CatBoost builds oblivious symmetric trees with ordered boosting for categoricals.',
      'Neither library supports missing values natively.',
      'Boosting trees cannot overfit if n_estimators is set high enough.',
    ],
    correctIndex: 1,
    explanation:
      'LightGBM optimizes speed via leaf-wise growth (watch num_leaves on small sets), whereas CatBoost uses symmetric trees and ordered target statistics to stop prediction shift.',
  },
  {
    id: 'q-u1-5',
    unitId: 'unit-1',
    difficulty: 'exam',
    topicTag: 'Meta-Ensembles',
    question: 'Why must Level-1 Stacking meta-learners be trained on out-of-fold (OOF) predictions instead of in-sample training predictions?',
    options: [
      'In-sample predictions take longer to compute.',
      'In-sample predictions cause severe leakage where the meta-learner blindly trusts the most overfitted base model.',
      'Soft voting only works on out-of-fold labels.',
      'StandardScaler fails on raw training predictions.',
    ],
    correctIndex: 1,
    explanation:
      'An overfitted base model looks nearly perfect in-sample. Using OOF predictions guarantees every meta-feature evaluates genuine generalization.',
  },
  // Unit 2
  {
    id: 'q-u2-1',
    unitId: 'unit-2',
    difficulty: 'exam',
    topicTag: 'Imbalanced Metrics',
    question: 'On a fraud dataset with 1% positive prevalence, what is the PR-AUC baseline of a completely random classifier?',
    options: ['0.50', '0.01', '0.99', '0.25'],
    correctIndex: 1,
    explanation:
      'ROC-AUC random baseline is always 0.50, while Precision-Recall AUC (PR-AUC) random baseline equals the positive class prevalence (0.01).',
  },
  {
    id: 'q-u2-2',
    unitId: 'unit-2',
    difficulty: 'foundations',
    topicTag: 'Matthews Correlation',
    question: 'Why is Matthews Correlation Coefficient (MCC) often preferred over accuracy or F1 on imbalanced binary classification?',
    options: [
      'It ignores True Negatives completely.',
      'It requires no threshold selection.',
      'It balances all four confusion matrix quadrants (TP, TN, FP, FN) and yields 0 for random guessing.',
      'It always ranges between 0 and 1.',
    ],
    correctIndex: 2,
    explanation:
      'MCC ranges from -1 to +1 and penalizes poor performance on either class symmetrically because all four counts appear in the formula.',
  },
  {
    id: 'q-u2-3',
    unitId: 'unit-2',
    difficulty: 'exam',
    topicTag: 'Cross-Validation',
    question: 'Your dataset has 8 MRI scans per patient across 200 patients, and you want to diagnose unseen future patients. Which CV splitter prevents leakage?',
    options: ['Random K-Fold with shuffle=True', 'GroupKFold or StratifiedGroupKFold grouped by patient_id', 'TimeSeriesSplit', 'Leave-One-Out on individual scans'],
    correctIndex: 1,
    explanation:
      'Splitting scans from the same patient across train and val lets the model memorize patient anatomy rather than disease signal. Group by patient_id!',
  },
  {
    id: 'q-u2-4',
    unitId: 'unit-2',
    difficulty: 'master',
    topicTag: 'Optuna & Bayesian Search',
    question: 'How does the TPE sampler inside Optuna / Hyperopt select the next hyperparameter configuration to test?',
    options: [
      'It enumerates every corner of a uniform Cartesian grid.',
      'It maximizes the density ratio l(x) / g(x) between top-performing ("good") and lower-performing ("bad") past trials.',
      'It picks points strictly at random without observing previous scores.',
      'It computes exact Hessians of the validation score with respect to learning rate.',
    ],
    correctIndex: 1,
    explanation:
      'TPE builds two Parzen density estimators—l(x) for top trials and g(x) for the rest—and favors configurations likely under l(x) and unlikely under g(x).',
  },
  {
    id: 'q-u2-5',
    unitId: 'unit-2',
    difficulty: 'exam',
    topicTag: 'SHAP vs LIME',
    question: 'Which interpretability method guarantees exact local accuracy (base + sum of attributions = prediction), consistency, and deterministic values on tree ensembles?',
    options: ['MDI impurity importance', 'Random LIME perturbations', 'TreeSHAP', 'Unscaled linear coefficients'],
    correctIndex: 2,
    explanation:
      'SHAP derives from cooperative game theory Shapley values and satisfies local accuracy, missingness, and consistency. TreeSHAP computes exact values deterministically.',
  },
  // Unit 3
  {
    id: 'q-u3-1',
    unitId: 'unit-3',
    difficulty: 'foundations',
    topicTag: 'Box-Cox vs Yeo-Johnson',
    question: 'When must you choose Yeo-Johnson (or log1p) instead of a Box-Cox transformation?',
    options: [
      'When the feature is strictly positive and Gaussian.',
      'When the feature contains zero or negative values.',
      'When using Random Forests.',
      'When performing one-hot encoding.',
    ],
    correctIndex: 1,
    explanation:
      'Box-Cox is mathematically defined only for strictly positive values (x > 0). Yeo-Johnson handles negatives, zeros, and positives directly.',
  },
  {
    id: 'q-u3-2',
    unitId: 'unit-3',
    difficulty: 'exam',
    topicTag: 'Target Encoding',
    question: 'Why does smoothed target encoding blend category means with the global prior using parameter m?',
    options: [
      'To force all categories to take the exact same constant value.',
      'To prevent rare low-count categories from overfitting extreme target means (e.g., 1 row with y=1 encoding as 1.0).',
      'To convert regression targets into binary labels.',
      'To skip cross-validation splits safely.',
    ],
    correctIndex: 1,
    explanation:
      'With n_c = 1 or 2 observations, raw mean encoding memorizes noise. Smoothing shrinks small-count means toward the global mean y_bar.',
  },
  {
    id: 'q-u3-3',
    unitId: 'unit-3',
    difficulty: 'exam',
    topicTag: 'Outlier Detection',
    question: 'Why does the Robust Z-Score (using median and MAD) outperform the standard Z-score on skewed data with extreme spikes?',
    options: [
      'Mean and standard deviation are heavily inflated by the very outliers you want to detect (masking effect).',
      'MAD runs strictly on GPU.',
      'Robust Z-Score automatically deletes negative numbers.',
      'Standard Z-Score only works on categorical columns.',
    ],
    correctIndex: 0,
    explanation:
      'A single huge spike pulls both mean and std toward it, hiding itself and moderate anomalies. Median and MAD have a 50% breakdown point.',
  },
  {
    id: 'q-u3-4',
    unitId: 'unit-3',
    difficulty: 'master',
    topicTag: 'PCA, t-SNE & UMAP',
    question: 'Which statement is TRUE regarding PCA, t-SNE, and UMAP?',
    options: [
      'The distance between two far-apart clusters on a t-SNE plot accurately measures true global dissimilarity.',
      't-SNE in scikit-learn supports fast .transform() on unseen test rows.',
      'UMAP preserves local neighborhoods while retaining more global structure than t-SNE, and supports .transform() for new data.',
      'PCA works best when features are left on completely different physical scales.',
    ],
    correctIndex: 2,
    explanation:
      't-SNE optimizes asymmetric KL divergence, distorting global distances and lacking .transform(). UMAP runs faster, retains more global geometry, and transforms unseen points.',
  },
  // Unit 4
  {
    id: 'q-u4-1',
    unitId: 'unit-4',
    difficulty: 'foundations',
    topicTag: 'Feature Selection',
    question: 'Which filter score detects non-linear relationships like y = x^2 where Pearson correlation equals 0?',
    options: ['Pearson correlation', 'ANOVA F-test', 'Mutual Information', 'VarianceThreshold'],
    correctIndex: 2,
    explanation:
      'Mutual Information measures general statistical dependence I(X;Y) >= 0 and hits 0 only when X and Y are strictly independent—catching non-linear curves effortlessly.',
  },
  {
    id: 'q-u4-2',
    unitId: 'unit-4',
    difficulty: 'exam',
    topicTag: 'Boruta vs Lasso',
    question: 'How does the Boruta wrapper algorithm decide which features are genuinely relevant?',
    options: [
      'It drops any feature with Pearson correlation below 0.5.',
      'It creates shuffled "shadow" copies of every feature, trains Random Forests, and keeps real features that consistently beat the best shadow feature.',
      'It shrinks all coefficients toward zero using L2 penalty only.',
      'It applies Chi-squared on negative standardized features.',
    ],
    correctIndex: 1,
    explanation:
      'Boruta finds ALL-relevant features by comparing real importances against randomized shadow features representing pure noise.',
  },
  {
    id: 'q-u4-3',
    unitId: 'unit-4',
    difficulty: 'exam',
    topicTag: 'Time-Series Features',
    question: 'Which pandas pattern prevents target leakage when computing a 7-day rolling average feature for predicting today’s sales?',
    options: [
      'df.groupby("store")["sales"].rolling(7).mean()',
      'df.groupby("store")["sales"].shift(1).groupby(df["store"]).rolling(7).mean()',
      'df["sales"].rolling(7, center=True).mean()',
      'df.sample(frac=1)["sales"].rolling(7).mean()',
    ],
    correctIndex: 1,
    explanation:
      'Always shift(1) BEFORE computing rolling stats on the target—otherwise today’s exact answer y_t leaks into your input feature! Grouping prevents cross-store bleed.',
  },
  {
    id: 'q-u4-4',
    unitId: 'unit-4',
    difficulty: 'exam',
    topicTag: 'Plotly & Bokeh',
    question: 'How does Bokeh enable instant linked brushing/selection across two side-by-side plots inside a standalone HTML dashboard?',
    options: [
      'By exporting both plots as static PNG files.',
      'By binding both figures to the same shared ColumnDataSource instance.',
      'By requiring a mandatory PostgreSQL server.',
      'By calling Plotly Express inside a Matplotlib figure.',
    ],
    correctIndex: 1,
    explanation:
      'Sharing one ColumnDataSource causes BokehJS to synchronize box/lasso selections instantaneously between linked glyphs right inside the browser.',
  },
];

export const BUILT_IN_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-u1-1',
    unitId: 'unit-1',
    front: 'What is the trade-off controlled by C and gamma in an RBF SVM?',
    back: 'C penalizes slack margin violations (high C = tight margin, overfit risk; low C = wide margin, smoother). gamma controls the RBF radius of influence (high gamma = tiny local islands, overfit risk; low gamma = smooth global curve).',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u1-2',
    unitId: 'unit-1',
    front: 'Write CART cost-complexity pruning objective and explain alpha.',
    back: 'R_alpha(T) = R(T) + alpha * |T|. Increasing alpha penalizes each extra leaf |T|, collapsing weak subtrees that fail to cut error by at least alpha per removed leaf.',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u1-3',
    unitId: 'unit-1',
    front: 'Why does Random Forest subsample features (sqrt(p)) at every split?',
    back: 'Ensemble variance = rho * sigma^2 + (1 - rho)/B * sigma^2. Feature subsampling decorrelates trees (lowers rho) so strong dominant predictors do not make every tree identical.',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u1-4',
    unitId: 'unit-1',
    front: 'Compare XGBoost, LightGBM, and CatBoost tree growth.',
    back: 'XGBoost: depth-wise + Hessian L1/L2 reg. LightGBM: leaf-wise (best-first) + GOSS/EFB (super fast on big data). CatBoost: oblivious symmetric trees + ordered boosting for native categoricals.',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u2-1',
    unitId: 'unit-2',
    front: 'Why choose PR-AUC over ROC-AUC on heavily imbalanced data?',
    back: 'ROC FPR = FP/(FP+TN) gets diluted by massive True Negatives, masking false-alarm explosions. PR-AUC tracks Precision vs Recall, ignoring TN completely; its random baseline equals positive prevalence.',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u2-2',
    unitId: 'unit-2',
    front: 'When should you use GroupKFold vs. TimeSeriesSplit?',
    back: 'GroupKFold when multiple rows share an entity (patient, user, store) so no entity leaks across train/val. TimeSeriesSplit when observations are ordered in time so you only train on past and test on future.',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u2-3',
    unitId: 'unit-2',
    front: 'Contrast SHAP vs. LIME for explaining individual predictions.',
    back: 'SHAP uses game-theoretic Shapley values (additive, consistent, exact/deterministic via TreeSHAP). LIME fits a local weighted linear surrogate around perturbed neighbors (model-agnostic, can fluctuate across runs).',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u3-1',
    unitId: 'unit-3',
    front: 'How do you prevent leakage in Target (Mean) Encoding?',
    back: '1) Compute category means using out-of-fold CV strictly inside training folds (never on train+val). 2) Apply Bayesian smoothing toward the global prior y_bar so rare categories do not memorize noise.',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u3-2',
    unitId: 'unit-3',
    front: 'Contrast MICE, k-NN imputation, and missForest.',
    back: 'MICE: iterative chained regression models across columns. k-NN: averages nearest scaled neighbors (sensitive to scaling). missForest: iterative Random Forests capturing complex non-linear mixed-type dependencies.',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u3-3',
    unitId: 'unit-3',
    front: 'How do Isolation Forest and LOF differ when flagging anomalies?',
    back: 'Isolation Forest measures average random tree path length (global outliers isolate quickly with short paths). LOF compares local reachability density against k neighbors (catches local outliers next to dense clusters).',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u4-1',
    unitId: 'unit-4',
    front: 'Differentiate Filter, Wrapper, and Embedded feature selection.',
    back: 'Filter: univariate stats before modeling (corr, chi2, MI, ANOVA). Wrapper: trains model subsets (RFE, Boruta shadow features). Embedded: selects during training (Lasso L1, ElasticNet, SHAP).',
    mastery: 'new',
    isBuiltIn: true,
  },
  {
    id: 'fc-u4-2',
    unitId: 'unit-4',
    front: 'Why use differencing (y_t - y_{t-1}) in time-series modeling?',
    back: 'Removes linear trends (or seasonal drift with lag s) to make the series stationary (constant mean/variance), enabling tree and linear models to extrapolate cleanly.',
    mastery: 'new',
    isBuiltIn: true,
  },
];

export const FORMULA_VAULT: FormulaReference[] = [
  {
    id: 'f-svm',
    unitId: 'unit-1',
    title: 'Soft-Margin SVM Objective',
    latex: '\\min_{w,b,\\xi} \\frac{1}{2}\\|w\\|^2 + C \\sum_{i=1}^n \\xi_i',
    explanation: 'Maximizes separating margin 2/||w|| while penalizing slack violations by C.',
    whenToUse: 'High-dimensional continuous or sparse text classification after StandardScaler.',
  },
  {
    id: 'f-rbf',
    unitId: 'unit-1',
    title: 'RBF (Gaussian) Kernel',
    latex: 'K(x_i, x_j) = \\exp(-\\gamma \\|x_i - x_j\\|^2)',
    explanation: 'Projects points implicitly into an infinite-dimensional similarity space.',
    whenToUse: 'Non-linear smooth decision boundaries on small-to-medium tabular datasets.',
  },
  {
    id: 'f-ccp',
    unitId: 'unit-1',
    title: 'Cost-Complexity Pruning',
    latex: 'R_\\alpha(T) = R(T) + \\alpha |\\tilde{T}|',
    explanation: 'Balances total leaf error R(T) against tree leaf count penalty alpha * |T|.',
    whenToUse: 'Post-pruning overgrown CART trees to cut variance.',
  },
  {
    id: 'f-xgb',
    unitId: 'unit-1',
    title: 'XGBoost Optimal Leaf Weight',
    latex: 'w_j^* = -\\frac{G_j}{H_j + \\lambda}',
    explanation: 'First-order gradient sum G_j divided by regularized Hessian curvature H_j + lambda.',
    whenToUse: 'Core second-order gradient boosting update.',
  },
  {
    id: 'f-mcc',
    unitId: 'unit-2',
    title: 'Matthews Correlation Coefficient',
    latex: '\\text{MCC} = \\frac{TP\\cdot TN - FP\\cdot FN}{\\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}}',
    explanation: 'Balanced correlation across all four confusion matrix quadrants (-1 to +1).',
    whenToUse: 'Single-threshold imbalanced binary classification evaluation.',
  },
  {
    id: 'f-lift',
    unitId: 'unit-2',
    title: 'Lift Ratio at Top-k%',
    latex: '\\text{Lift}(k) = \\frac{\\text{Precision}@k}{\\text{Base Rate}} = \\frac{\\text{Gain}(k)}{k}',
    explanation: 'Measures how many times better top-k targeting beats random sampling.',
    whenToUse: 'Marketing outreach, churn retention, fraud triage capacity limits.',
  },
  {
    id: 'f-shap',
    unitId: 'unit-2',
    title: 'Shapley Value Attribution',
    latex: '\\phi_j(x) = \\sum_{S \\subseteq F\\setminus\\{j\\}} \\frac{|S|!(|F|-|S|-1)!}{|F|!}[f_{S\\cup\\{j\\}} - f_S]',
    explanation: 'Exact marginal contribution averaged over every feature coalition S.',
    whenToUse: 'Auditing and debugging black-box predictions locally and globally.',
  },
  {
    id: 'f-boxcox',
    unitId: 'unit-3',
    title: 'Box-Cox Transformation',
    latex: 'y^{(\\lambda)} = \\frac{x^\\lambda - 1}{\\lambda} \\; (\\lambda\\neq 0), \\quad \\ln(x) \\; (\\lambda=0)',
    explanation: 'Monotonic power curve estimated by MLE to stabilize variance and reduce skew (x > 0).',
    whenToUse: 'Strictly positive right-skewed numeric features before linear/SVM/NN models.',
  },
  {
    id: 'f-te',
    unitId: 'unit-3',
    title: 'Smoothed Target Encoding',
    latex: 'S_c = \\frac{n_c\\bar{y}_c + m\\bar{y}_{\\text{global}}}{n_c + m}',
    explanation: 'Blends category target mean toward global prior to stop overfitting rare categories.',
    whenToUse: 'High-cardinality categorical features fitted inside CV folds.',
  },
  {
    id: 'f-mad',
    unitId: 'unit-3',
    title: 'Robust Z-Score (MAD)',
    latex: 'M_i = \\frac{0.6745(x_i - \\tilde{x})}{\\mathrm{median}(|x_i - \\tilde{x}|)}',
    explanation: 'Outlier-resistant standardized score flagging |M_i| > 3.5.',
    whenToUse: 'Heavy-tailed distributions where mean/std get masked by spikes.',
  },
  {
    id: 'f-iforest',
    unitId: 'unit-3',
    title: 'Isolation Forest Score',
    latex: 's(x,n) = 2^{-E[h(x)] / c(n)}',
    explanation: 'Anomalies sit alone and produce short random partition path lengths h(x).',
    whenToUse: 'Fast global anomaly detection in high-dimensional tabular data.',
  },
  {
    id: 'f-elastic',
    unitId: 'unit-4',
    title: 'ElasticNet Regularization',
    latex: '\\frac{1}{2n}\\|y - X\\beta\\|_2^2 + \\alpha\\!\\left(\\rho\\|\\beta\\|_1 + \\frac{1-\\rho}{2}\\|\\beta\\|_2^2\\right)',
    explanation: 'Unifies sparse Lasso feature selection (L1) with grouped Ridge stability (L2).',
    whenToUse: 'Wide correlated datasets needing automatic embedded feature selection.',
  },
  {
    id: 'f-mi',
    unitId: 'unit-4',
    title: 'Mutual Information',
    latex: 'I(X;Y) = \\sum_{x,y} p(x,y) \\log \\frac{p(x,y)}{p(x)p(y)}',
    explanation: 'Captures any linear or non-linear statistical dependency.',
    whenToUse: 'Fast univariate filter screening before model training.',
  },
  {
    id: 'f-diff',
    unitId: 'unit-4',
    title: 'Seasonal & First Differencing',
    latex: '\\Delta y_t = y_t - y_{t-1}, \\qquad \\Delta_s y_t = y_t - y_{t-s}',
    explanation: 'Eliminates trend and periodic seasonality to induce stationarity.',
    whenToUse: 'Preparing non-stationary forecasting targets and series.',
  },
];

export const CODE_RECIPES: CodeRecipe[] = [
  {
    id: 'r-stack',
    unitId: 'unit-1',
    library: 'scikit-learn',
    title: 'Leak-Free Multi-Family Stacking',
    code: `from sklearn.ensemble import StackingClassifier, RandomForestClassifier
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

stack = StackingClassifier(
    estimators=[
        ("svm", make_pipeline(StandardScaler(), SVC(probability=True, C=2.0))),
        ("rf", RandomForestClassifier(n_estimators=300, max_features="sqrt", random_state=42)),
    ],
    final_estimator=LogisticRegression(C=0.5),
    cv=5,
)`,
  },
  {
    id: 'r-optuna',
    unitId: 'unit-2',
    library: 'Optuna + SHAP',
    title: 'Bayesian Tuning + TreeSHAP Inspection',
    code: `import optuna, shap
from sklearn.model_selection import cross_val_score

def objective(trial):
    params = {
        "learning_rate": trial.suggest_float("learning_rate", 1e-3, 0.2, log=True),
        "max_depth": trial.suggest_int("max_depth", 3, 9),
    }
    return cross_val_score(build_xgb(params), X_tr, y_tr, cv=5, scoring="average_precision").mean()

study = optuna.create_study(direction="maximize")
study.optimize(objective, n_trials=35)
shap_vals = shap.TreeExplainer(final_model)(X_val)`,
  },
  {
    id: 'r-umap',
    unitId: 'unit-3',
    library: 'UMAP + LOF',
    title: 'Anomaly Check & Manifold Projection',
    code: `from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import LocalOutlierFactor
import umap

X_s = StandardScaler().fit_transform(X_train)
flags = LocalOutlierFactor(n_neighbors=20, contamination=0.02).fit_predict(X_s)
embedding = umap.UMAP(n_neighbors=15, min_dist=0.1, random_state=42).fit_transform(X_s)`,
  },
  {
    id: 'r-ts',
    unitId: 'unit-4',
    library: 'pandas',
    title: 'Causal Lag & Rolling Window Engineering',
    code: `df = df.sort_values(["entity", "date"])
g = df.groupby("entity")["target"]
df["lag_1"] = g.shift(1)
df["lag_7"] = g.shift(7)
df["roll_7_mean"] = g.shift(1).groupby(df["entity"]).transform(lambda s: s.rolling(7).mean())
df["diff_1"] = g.diff(1)`,
  },
  {
    id: 'r-plotly',
    unitId: 'unit-4',
    library: 'Plotly Express',
    title: 'WebGL Interactive Scatter Dashboard',
    code: `import plotly.express as px
fig = px.scatter(
    df, x="umap_1", y="umap_2", color="class_label",
    hover_data=["id", "prob", "error"],
    render_mode="webgl", template="plotly_dark"
)
fig.update_layout(height=480, title="Model Manifold Explorer")
fig.show()`,
  },
  {
    id: 'r-bokeh',
    unitId: 'unit-4',
    library: 'Bokeh',
    title: 'Linked Brushing via ColumnDataSource',
    code: `from bokeh.plotting import figure, show
from bokeh.layouts import row
from bokeh.models import ColumnDataSource

source = ColumnDataSource(df)
left = figure(tools="box_select,lasso_select,reset", title="Features")
left.scatter("x", "y", source=source, color="#38bdf8", size=6)
right = figure(tools="box_select,reset", title="Residuals")
right.scatter("y_pred", "resid", source=source, color="#a78bfa", size=6)
show(row(left, right))`,
  },
];
