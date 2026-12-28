import { GOJO_ASSETS } from '../lib/assets';
import type { UnitData } from '../types';

export const COURSE_UNITS: UnitData[] = [
  {
    id: 'unit-1',
    number: 1,
    title: 'Advanced ML Algorithms',
    hours: 10,
    subtitle: 'Margins, Trees, Ensembles & Boosting',
    description:
      'Master geometric margin classifiers, impurity-driven trees with cost-complexity pruning, parallel bagging ensembles, modern gradient boosting libraries, and stacked meta-learners.',
    image: GOJO_ASSETS.unit1,
    accentHex: '#38BDF8',
    topics: [
      {
        id: 'u1-svm',
        unitId: 'unit-1',
        order: 1,
        title: 'Support Vector Machines: Linear, Kernels & Soft-Margin Tuning',
        shortTitle: 'SVMs & Kernels',
        summary:
          'Maximize the geometric margin between classes, project non-linear data into higher dimensions via the kernel trick, and balance slack violations with C and gamma.',
        durationMin: 120,
        gojoTip:
          'Think of the margin as untouchable space around the decision boundary. Only the support vectors sitting right on or inside that edge actually hold the plane in place—everything far away can vanish without shifting the boundary.',
        intuition: [
          'A linear classifier can draw infinitely many separating lines; SVM picks the unique hyperplane with the widest perpendicular street (margin = 2 / ||w||) between the closest positive and negative points.',
          'Real datasets overlap or contain noise. Soft-margin SVM introduces slack variables (xi_i >= 0) and a penalty hyperparameter C. High C refuses errors (tight margin, risk of overfitting); low C allows violations for a wider, smoother margin.',
          'When classes are inseparable in raw coordinates, the kernel trick computes inner products phi(x_i)^T phi(x_j) directly in high or infinite dimensions without explicitly constructing the transformed vectors.',
        ],
        keyConcepts: [
          {
            name: 'Linear vs. Kernel Boundaries',
            detail:
              'Linear kernel fits fast on high-dimensional sparse data (e.g., TF-IDF text). RBF (Gaussian) creates localized circular islands controlled by gamma. Polynomial kernel captures degree-d feature interactions.',
          },
          {
            name: 'Role of C (Regularization Inverse)',
            detail:
              'C multiplies the hinge loss penalty. Small C = stronger regularization, wider margin, higher bias. Large C = weak regularization, narrower margin, higher variance.',
          },
          {
            name: 'Role of gamma (RBF Kernel)',
            detail:
              'gamma sets how tightly each training point shapes the boundary. Large gamma shrinks the radius of influence around support vectors, causing jagged islands that overfit; small gamma produces smooth global curves.',
          },
          {
            name: 'Mandatory Feature Scaling',
            detail:
              'Because SVMs maximize Euclidean margin and compute dot products/distances, unscaled features dominate the geometry. Always fit StandardScaler inside the CV pipeline.',
          },
        ],
        formulas: [
          {
            label: 'Soft-Margin Primal Objective',
            latex: '\\min_{w,b,\\xi} \\; \\frac{1}{2}\\|w\\|^2 + C \\sum_{i=1}^{n} \\xi_i \\quad \\text{s.t. } y_i(w^T x_i + b) \\ge 1 - \\xi_i, \\; \\xi_i \\ge 0',
            note: 'Maximizes 1/||w|| while penalizing margin violations with C.',
          },
          {
            label: 'RBF (Gaussian) Kernel',
            latex: 'K(x_i, x_j) = \\exp\\!\\left(-\\gamma \\|x_i - x_j\\|^2\\right), \\quad \\gamma = \\frac{1}{2\\sigma^2}',
            note: 'Maps vectors implicitly into an infinite-dimensional Hilbert space.',
          },
          {
            label: 'Hinge Loss Equivalence',
            latex: 'L_{\\text{hinge}}(y, f(x)) = \\max\\!\\left(0,\\; 1 - y \\cdot f(x)\\right)',
            note: 'Zero penalty once correctly classified outside the margin (>= 1).',
          },
        ],
        comparison: {
          headers: ['Kernel', 'Formula', 'Best For', 'Primary Tuning Params'],
          rows: [
            { feature: 'Linear', values: ['x^T z', 'Text, sparse high-D data', 'C'] },
            { feature: 'Polynomial', values: ['(gamma x^T z + r)^d', 'Explicit degree-d interactions', 'C, degree, coef0'] },
            { feature: 'RBF', values: ['exp(-gamma ||x - z||^2)', 'Smooth non-linear tabular data', 'C, gamma'] },
            { feature: 'Sigmoid', values: ['tanh(gamma x^T z + r)', 'Rarely optimal; MLP-like', 'C, gamma, coef0'] },
          ],
        },
        codeTitle: 'Scaling + Soft-Margin RBF SVM Pipeline',
        codeSnippet: `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.model_selection import GridSearchCV, StratifiedKFold

pipe = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(kernel="rbf", probability=True, random_state=42)),
])

param_grid = {
    "svm__C": [0.1, 1, 10, 100],
    "svm__gamma": ["scale", 0.01, 0.1, 1.0],
}

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
search = GridSearchCV(pipe, param_grid, scoring="roc_auc", cv=cv, n_jobs=-1)
search.fit(X_train, y_train)
print("Best params:", search.best_params_, "Support vectors:", search.best_estimator_["svm"].n_support_)`,
        examTraps: [
          'Forgetting to scale features before fitting SVC causes huge numerical bias toward high-magnitude columns.',
          'Confusing high C with high regularization—remember C is the INVERSE of regularization strength.',
          'Expecting SVC.predict_proba to be free: probability=True triggers an extra 5-fold Platt scaling fit internally.',
        ],
        labType: 'svm-trees',
      },
      {
        id: 'u1-trees',
        unitId: 'unit-1',
        order: 2,
        title: 'Decision Trees: CART, Impurity Measures & Pruning',
        shortTitle: 'Decision Trees & CART',
        summary:
          'Build binary axis-aligned splits with CART, compare Gini, Entropy, and MSE impurity criteria, and prevent overfitting with pre-pruning and minimal cost-complexity pruning.',
        durationMin: 120,
        gojoTip:
          'A deep unpruned tree memorizes every training example like a paranoid student. Cost-complexity pruning is the clean cut: keep a subtree only if its drop in training error pays more than the alpha penalty per leaf.',
        intuition: [
          'CART (Classification and Regression Trees) always performs greedy binary splits (feature j <= threshold t), choosing the split that produces the largest weighted reduction in node impurity.',
          'For classification, Gini impurity measures the probability of misclassifying a randomly chosen element if labeled by node distribution; Entropy measures expected information bits. Both peak at balanced classes and hit 0 at pure nodes.',
          'Without stopping rules, trees grow until every leaf holds 1 sample (0 training error, awful test variance). Pre-pruning restricts growth early (max_depth, min_samples_leaf); post-pruning grows a full tree and collapses weak branches back up.',
        ],
        keyConcepts: [
          {
            name: 'Gini vs. Entropy vs. MSE',
            detail:
              'Gini avoids logarithms so it runs slightly faster; Entropy (log loss) is slightly more sensitive to rare class probabilities. For regression, CART minimizes MSE (variance reduction) or MAE.',
          },
          {
            name: 'Pre-Pruning (Early Stopping)',
            detail:
              'Stops splitting before a branch overfits using max_depth, min_samples_split, min_samples_leaf, and min_impurity_decrease. Fast, though can suffer from horizon effects.',
          },
          {
            name: 'Post-Pruning (Cost-Complexity)',
            detail:
              'Scikit-learn implements minimal cost-complexity pruning (ccp_alpha). Increasing alpha penalizes extra leaves |T|, systematically collapsing the weakest internal links into leaves along a pruning path.',
          },
          {
            name: 'Scale Invariance & Missing Values',
            detail:
              'Monotonic transformations (scaling, log) do not change split ordering for single trees. However, CART splits are axis-aligned and struggle with smooth diagonal boundaries without many staircases.',
          },
        ],
        formulas: [
          {
            label: 'Gini Impurity & Entropy',
            latex: 'G(t) = 1 - \\sum_{k=1}^{K} p_k^2, \\qquad H(t) = -\\sum_{k=1}^{K} p_k \\log_2 p_k',
            note: 'For binary classes (p, 1-p), Gini peaks at 0.5 and Entropy peaks at 1.0.',
          },
          {
            label: 'Weighted Information Gain',
            latex: '\\Delta I = I(t) - \\frac{n_L}{n} I(t_L) - \\frac{n_R}{n} I(t_R)',
            note: 'CART picks (feature, threshold) maximizing impurity drop.',
          },
          {
            label: 'Cost-Complexity Objective',
            latex: 'R_\\alpha(T) = R(T) + \\alpha |\\tilde{T}|',
            note: 'R(T) is total leaf impurity; |T| is leaf count; alpha penalizes complexity.',
          },
        ],
        codeTitle: 'Finding Optimal ccp_alpha via Pruning Path',
        codeSnippet: `from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import cross_val_score
import numpy as np

base_tree = DecisionTreeClassifier(random_state=42)
path = base_tree.cost_complexity_pruning_path(X_train, y_train)
ccp_alphas = path.ccp_alphas[:-1]  # drop trivial root-only tree

# Sample alphas to keep CV fast on large datasets
grid = np.unique(np.quantile(ccp_alphas, np.linspace(0, 1, 20)))
scores = [
    cross_val_score(DecisionTreeClassifier(ccp_alpha=a, random_state=42), X_train, y_train, cv=5).mean()
    for a in grid
]
best_alpha = grid[int(np.argmax(scores))]
pruned_tree = DecisionTreeClassifier(ccp_alpha=best_alpha, random_state=42).fit(X_train, y_train)
print(f"Best alpha={best_alpha:.5f}, Leaves={pruned_tree.get_n_leaves()}")`,
        examTraps: [
          'Assuming Gini and Entropy yield dramatically different trees—in practice they agree over 98% of the time.',
          'Thinking Decision Trees require feature scaling—they only compare rank order within one feature at a time.',
          'Pruning with the largest alpha on the path leaves just a single root node predicting the majority class.',
        ],
        labType: 'svm-trees',
      },
      {
        id: 'u1-bagging-rf',
        unitId: 'unit-1',
        order: 3,
        title: 'Bagging, Extra Trees & Random Forests',
        shortTitle: 'Bagging & Random Forests',
        summary:
          'Crush tree variance by training diverse deep trees in parallel on bootstrap samples and random feature subsets, while validating for free with Out-of-Bag (OOB) error.',
        durationMin: 120,
        gojoTip:
          'A single deep tree has low bias and wild variance. Average hundreds of decorrelated trees together and the noise cancels itself out like static vanishing from a clean signal.',
        intuition: [
          'Bagging (Bootstrap Aggregating) draws B datasets of size n with replacement and trains an independent high-variance estimator on each. Averaging predictions cuts variance without raising bias.',
          'Random Forest adds a crucial twist: at EVERY split, each tree may only consider a random subset of m features (typically sqrt(p) for classification, p/3 for regression). That prevents one dominant feature from making all trees look identical.',
          'Extra Trees (Extremely Randomized Trees) go one step further: instead of searching for the optimal threshold per feature, they draw random thresholds and keep the best of them—reducing variance slightly more and training noticeably faster.',
        ],
        keyConcepts: [
          {
            name: 'Out-of-Bag (OOB) Error',
            detail:
              'Each bootstrap sample includes ~63.2% of unique rows (1 - e^-1), leaving ~36.8% unseen. Predicting each row using only trees that excluded it yields an unbiased internal validation score without a separate holdout fold.',
          },
          {
            name: 'MDI vs. Permutation Importance',
            detail:
              'Mean Decrease in Impurity (MDI / feature_importances_) is fast but biased toward high-cardinality continuous features. Always cross-check with permutation importance on held-out validation data.',
          },
          {
            name: 'Why Correlation Controls Variance',
            detail:
              'Ensemble variance equals rho * sigma^2 + (1 - rho)/B * sigma^2. Adding more trees shrinks the second term to 0, while feature subsampling lowers inter-tree correlation rho.',
          },
        ],
        formulas: [
          {
            label: 'Probability a Sample Is Out-of-Bag',
            latex: 'P(\\text{OOB}) = \\left(1 - \\frac{1}{n}\\right)^n \\xrightarrow{n \\to \\infty} \\frac{1}{e} \\approx 0.368',
            note: 'Roughly 36.8% of training rows act as validation samples per tree.',
          },
          {
            label: 'Variance of Correlated Ensemble',
            latex: '\\mathrm{Var}(\\bar{f}) = \\rho\\,\\sigma^2 + \\frac{1 - \\rho}{B}\\,\\sigma^2',
            note: 'Lowering tree correlation rho is the secret behind Random Forests.',
          },
        ],
        comparison: {
          headers: ['Model', 'Row Sampling', 'Feature Splits', 'Speed / Variance'],
          rows: [
            { feature: 'Bagging Trees', values: ['Bootstrap', 'All p features, optimal threshold', 'Medium / Higher tree corr.'] },
            { feature: 'Random Forest', values: ['Bootstrap', 'Random subset m, optimal threshold', 'Medium / Lower tree corr.'] },
            { feature: 'Extra Trees', values: ['Default: full set', 'Random subset m, random threshold', 'Fastest / Often lowest variance'] },
          ],
        },
        codeTitle: 'Random Forest with OOB Score vs. Extra Trees',
        codeSnippet: `from sklearn.ensemble import RandomForestClassifier, ExtraTreesClassifier

rf = RandomForestClassifier(
    n_estimators=400,
    max_features="sqrt",
    oob_score=True,
    n_jobs=-1,
    random_state=42,
).fit(X_train, y_train)

et = ExtraTreesClassifier(
    n_estimators=400,
    max_features="sqrt",
    n_jobs=-1,
    random_state=42,
).fit(X_train, y_train)

print(f"RF OOB Accuracy: {rf.oob_score_:.4f}")
print(f"RF Test Acc: {rf.score(X_test, y_test):.4f} | ET Test Acc: {et.score(X_test, y_test):.4f}")`,
        examTraps: [
          'Adding more trees in Random Forest will NOT cause overfitting—it only stabilizes variance at diminishing compute returns.',
          'Trusting default MDI feature_importances_ when columns include unique IDs or noisy continuous variables.',
          'Forgetting that ExtraTrees defaults to bootstrap=False; you must pass bootstrap=True to compute OOB score on ExtraTrees.',
        ],
      },
      {
        id: 'u1-boosting',
        unitId: 'unit-1',
        order: 4,
        title: 'Gradient Boosting: GBM, XGBoost, LightGBM & CatBoost',
        shortTitle: 'Gradient Boosting',
        summary:
          'Reduce bias sequentially by fitting shallow trees to pseudo-residuals (negative gradients), and master the speed, regularization, and categorical advantages of XGBoost, LightGBM, and CatBoost.',
        durationMin: 150,
        gojoTip:
          'Bagging works in parallel to quiet noisy trees. Boosting works in sequence—every new weak learner inspects where the ensemble missed and focuses specifically on fixing those exact residuals.',
        intuition: [
          'Gradient Boosting Machines (GBM) treat boosting as functional gradient descent: start with a constant prediction F_0(x), compute negative gradients (pseudo-residuals) of the loss, fit a shallow tree h_m(x), and take a small step eta * h_m(x).',
          'XGBoost adds second-order Taylor expansion (Hessian curvature), explicit L1/L2 leaf weight regularization, sparsity-aware split finding for missing values, and cache-efficient histogram splits.',
          'LightGBM accelerates training on huge tabular data via leaf-wise growth (splits the single leaf with highest loss reduction), Gradient-based One-Side Sampling (GOSS), and Exclusive Feature Bundling (EFB).',
          'CatBoost prevents prediction shift (target leakage during sequential boosting) using ordered boosting and builds balanced symmetric (oblivious) trees that act as fast, regularizing lookup tables while natively handling raw categoricals.',
        ],
        keyConcepts: [
          {
            name: 'Depth-wise vs. Leaf-wise Growth',
            detail:
              'XGBoost typically grows level-by-level (balanced depth). LightGBM grows leaf-wise (deeper unbalanced paths)—faster and more accurate on large data, though prone to overfitting small datasets unless num_leaves is tuned.',
          },
          {
            name: 'Learning Rate (eta) vs. n_estimators',
            detail:
              'Lower learning rate requires more boosting rounds but generalizes better. Pair low eta (0.01–0.05) with early stopping on a validation set.',
          },
          {
            name: 'Second-Order Split Gain (XGBoost)',
            detail:
              'Using both first derivatives g_i and second derivatives h_i gives closed-form optimal leaf weights w_j* = -G_j / (H_j + lambda) and exact pruning gain gamma.',
          },
        ],
        formulas: [
          {
            label: 'Functional Gradient Update',
            latex: 'F_m(x) = F_{m-1}(x) + \\eta \\, h_m(x), \\qquad r_{im} = -\\left[\\frac{\\partial L(y_i, F(x_i))}{\\partial F(x_i)}\\right]_{F=F_{m-1}}',
            note: 'For MSE loss, the pseudo-residual is simply (y_i - F_{m-1}(x_i)).',
          },
          {
            label: 'XGBoost Optimal Leaf Weight & Gain',
            latex: 'w_j^* = -\\frac{G_j}{H_j + \\lambda}, \\qquad \\text{Gain} = \\frac{1}{2}\\left[\\frac{G_L^2}{H_L+\\lambda} + \\frac{G_R^2}{H_R+\\lambda} - \\frac{(G_L+G_R)^2}{H_L+H_R+\\lambda}\\right] - \\gamma',
            note: 'Lambda applies L2 shrinkage on leaf values; gamma is the minimum split gain.',
          },
        ],
        comparison: {
          headers: ['Library', 'Tree Growth', 'Missing / Categorical', 'Standout Strength'],
          rows: [
            { feature: 'XGBoost', values: ['Depth-wise (or lossguide)', 'Native missing; optional cat', 'Exact L1/L2 Hessian reg, rock-solid'] },
            { feature: 'LightGBM', values: ['Leaf-wise (best-first)', 'Native missing & categorical', 'Fastest on wide/large tabular sets'] },
            { feature: 'CatBoost', values: ['Oblivious (symmetric)', 'Ordered target stats built-in', 'Best zero-tuning categorical accuracy'] },
          ],
        },
        codeTitle: 'Boosting Comparison Blueprint (XGB / LGBM / CatBoost)',
        codeSnippet: `# XGBoost with early stopping
import xgboost as xgb
xgb_model = xgb.XGBClassifier(
    n_estimators=2000,
    learning_rate=0.03,
    max_depth=5,
    subsample=0.8,
    colsample_bytree=0.8,
    reg_lambda=2.0,
    early_stopping_rounds=50,
    eval_metric="logloss",
    random_state=42,
)
xgb_model.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)

# LightGBM leaf-wise tuning tip: keep num_leaves < 2^max_depth
# CatBoost tip: pass cat_features=[col_indices] directly without one-hot encoding`,
        examTraps: [
          'Unlike Random Forests, setting n_estimators arbitrarily high in Gradient Boosting DOES overfit—always use early stopping or CV.',
          'Leaving LightGBM num_leaves=31 on a tiny 300-row dataset causes severe overfitting.',
          'One-hot encoding high-cardinality categorical columns before CatBoost throws away its biggest ordered-encoding advantage.',
        ],
      },
      {
        id: 'u1-meta-ensembles',
        unitId: 'unit-1',
        order: 5,
        title: 'Meta-Ensembles: Stacking, Blending & Voting',
        shortTitle: 'Stacking & Voting',
        summary:
          'Combine genuinely diverse model families (e.g., SVM + Random Forest + XGBoost + Logistic Regression) to squeeze out top leaderboard performance without leakage.',
        durationMin: 90,
        gojoTip:
          'Blending three identical XGBoost models barely moves the needle. True ensemble strength comes from mixing completely different inductive biases—a geometric SVM, a smooth linear model, and a sharp boosted tree.',
        intuition: [
          'Voting combines predictions directly without learning extra weights: Hard Voting takes majority class labels; Soft Voting averages predicted probabilities (usually better because confident models carry more sway).',
          'Stacking (Stacked Generalization) trains a Level-1 meta-model (often Ridge/LogisticRegression to stay regularized) on out-of-fold (OOF) predictions produced by diverse Level-0 base models using K-fold CV.',
          'Blending uses a simpler fixed holdout split (e.g., train base models on 70%, generate predictions on a 15% blend set to train the meta-learner, evaluate on final 15%). Faster and simpler, though uses slightly less training data per base model.',
        ],
        keyConcepts: [
          {
            name: 'Out-of-Fold (OOF) Predictions Prevent Leakage',
            detail:
              'If you train the meta-learner on IN-SAMPLE base predictions, it will blindly trust the most overfitted base model (like a deep tree). OOF predictions force every meta-feature to be unseen.',
          },
          {
            name: 'Diversity Beats Raw Score',
            detail:
              'Two models with 0.88 AUC and low error correlation often beat three 0.89 AUC models from the same family when stacked together.',
          },
          {
            name: 'Regularize the Meta-Learner',
            detail:
              'Keep the Level-1 model simple (LogisticRegression, Ridge, or tiny shallow MLP) to avoid compounding variance across levels.',
          },
        ],
        formulas: [
          {
            label: 'Soft Voting Probability Aggregation',
            latex: '\\hat{p}(y=c \\mid x) = \\frac{\\sum_{m=1}^{M} w_m \\, p_m(y=c \\mid x)}{\\sum_{m=1}^{M} w_m}',
            note: 'Weights w_m can reflect validation performance or remain uniform.',
          },
          {
            label: 'Level-1 Stacking Feature Matrix',
            latex: 'Z_i = \\left[\\hat{f}_1^{(-k(i))}(x_i),\\; \\hat{f}_2^{(-k(i))}(x_i),\\; \\dots,\\; \\hat{f}_M^{(-k(i))}(x_i)\\right]',
            note: 'Each base model m predicts row i using the fold model that never trained on row i.',
          },
        ],
        codeTitle: 'Leak-Free Stacking & Soft Voting in scikit-learn',
        codeSnippet: `from sklearn.ensemble import StackingClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

estimators = [
    ("svm", make_pipeline(StandardScaler(), SVC(probability=True, C=3, random_state=42))),
    ("rf", RandomForestClassifier(n_estimators=300, max_features="sqrt", random_state=42)),
    ("gb", GradientBoostingClassifier(n_estimators=200, learning_rate=0.05, random_state=42)),
]

stack = StackingClassifier(
    estimators=estimators,
    final_estimator=LogisticRegression(C=0.5),
    cv=5,  # automatically creates leak-free out-of-fold predictions
    stack_method="predict_proba",
    n_jobs=-1,
)
soft_vote = VotingClassifier(estimators=estimators, voting="soft")
stack.fit(X_train, y_train)`,
        examTraps: [
          'Fitting a meta-model on base model predictions computed on the same rows they trained on causes catastrophic leakage.',
          'Confusing Blending (single holdout set for meta-features) with Stacking (full K-fold out-of-fold matrix).',
          'Using an unregularized deep tree as the Level-1 meta-learner—it easily overfits correlated base predictions.',
        ],
      },
    ],
  },
  {
    id: 'unit-2',
    number: 2,
    title: 'Advanced Model Evaluation & Hyperparameter Tuning',
    hours: 10,
    subtitle: 'Imbalanced Metrics, CV Splits, Optuna & XAI',
    description:
      'Measure real model quality under severe class imbalance, eliminate data leakage with proper CV splitters, optimize hyperparameters efficiently with Bayesian search, and explain predictions with SHAP and LIME.',
    image: GOJO_ASSETS.unit2,
    accentHex: '#818CF8',
    topics: [
      {
        id: 'u2-metrics',
        unitId: 'unit-2',
        order: 1,
        title: 'ROC-AUC, PR-AUC, Matthews Correlation & Lift/Gain Charts',
        shortTitle: 'Evaluation Metrics',
        summary:
          'Stop relying on raw accuracy for imbalanced datasets. Evaluate ranking power across thresholds with ROC-AUC vs PR-AUC, measure balanced correlation with MCC, and quantify business targeting with Lift & Gain.',
        durationMin: 120,
        gojoTip:
          'When fraud is 0.5% of transactions, a dummy model predicting "no fraud" gets 99.5% accuracy and catches zero criminals. PR-AUC and MCC expose weak models immediately.',
        intuition: [
          'ROC plots TPR (Recall) against FPR = FP / (FP + TN). Because TN is gigantic on imbalanced data, a large jump in false positives barely moves FPR—making ROC-AUC look misleadingly optimistic.',
          'Precision-Recall (PR) plots Precision = TP / (TP + FP) against Recall = TP / (TP + FN). It completely ignores True Negatives, forcing the model to justify every positive alarm it raises.',
          'Matthews Correlation Coefficient (MCC) treats binary labels as a correlation between ground truth and predictions across all four confusion-matrix quadrants, ranging from -1 (perfect inverse) to +1 (perfect match), 0 (random).',
          'Cumulative Gain shows what fraction of all positives you capture when contacting the top k% ranked predictions; Lift divides that capture rate by the random baseline (e.g., Lift = 3.2x in top decile).',
        ],
        keyConcepts: [
          {
            name: 'PR-AUC Baseline Equals Positive Prevalence',
            detail:
              'A random classifier gets ROC-AUC = 0.50 regardless of imbalance, whereas its PR-AUC baseline equals P / (P + N) (e.g., 0.02 on a 2% positive dataset).',
          },
          {
            name: 'Threshold Independence vs. Deployment',
            detail:
              'ROC-AUC and PR-AUC evaluate ranking across ALL thresholds. MCC, F1, Precision, and Recall require picking one threshold matched to business error costs.',
          },
          {
            name: 'Top-Decile Lift in Marketing/Risk',
            detail:
              'Sort test observations by predicted probability descending, bin into 10 deciles. Decile 1 Lift = (% positives in decile 1) / (overall % positives).',
          },
        ],
        formulas: [
          {
            label: 'Matthews Correlation Coefficient (MCC)',
            latex: '\\text{MCC} = \\frac{TP\\cdot TN - FP\\cdot FN}{\\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}}',
            note: 'Symmetric, robust under heavy class imbalance; returns 0 if any denominator factor is 0.',
          },
          {
            label: 'Lift at Top-k% Cutoff',
            latex: '\\text{Lift}(k) = \\frac{\\text{Precision}@k}{\\text{Base Rate}} = \\frac{\\text{Gain}(k)}{k}',
            note: 'Lift = 1.0 means identical to random selection.',
          },
        ],
        codeTitle: 'Computing ROC-AUC, PR-AUC, MCC & Top-Decile Lift',
        codeSnippet: `from sklearn.metrics import (
    roc_auc_score, average_precision_score, matthews_corrcoef
)
import numpy as np

probs = model.predict_proba(X_val)[:, 1]
preds = (probs >= 0.35).astype(int)

roc_auc = roc_auc_score(y_val, probs)
pr_auc = average_precision_score(y_val, probs)  # PR-AUC
mcc = matthews_corrcoef(y_val, preds)

# Top-decile (10%) Lift
k = max(1, int(0.10 * len(y_val)))
top_idx = np.argsort(probs)[::-1][:k]
lift_10 = y_val.iloc[top_idx].mean() / y_val.mean()
print(f"ROC-AUC={roc_auc:.3f} | PR-AUC={pr_auc:.3f} | MCC={mcc:.3f} | Lift@10%={lift_10:.2f}x")`,
        examTraps: [
          'Comparing two imbalanced models solely by ROC-AUC when false positives are expensive—check PR-AUC too.',
          'Thinking PR-AUC baseline is 0.5—it equals the positive class prevalence.',
          'Forgetting MCC depends on a chosen classification threshold, unlike AUC metrics.',
        ],
        labType: 'evaluation-cv',
      },
      {
        id: 'u2-cv',
        unitId: 'unit-2',
        order: 2,
        title: 'Cross-Validation: Stratified K-Fold, Group K-Fold & Time Series Split',
        shortTitle: 'CV Split Strategies',
        summary:
          'Match your validation split strictly to the data generation structure so you never fool yourself with leaked patients, users, or future timestamps.',
        durationMin: 90,
        gojoTip:
          'If your CV score looks impossibly high on day one, stop celebrating—check for leakage immediately. Random K-Fold quietly leaks future rows and repeat users straight into training.',
        intuition: [
          'Stratified K-Fold preserves the exact class proportion inside every fold—essential whenever the target is imbalanced or classes are small.',
          'Group K-Fold guarantees that all records belonging to the same entity (patient, customer, store, document) sit exclusively in either train OR validation—never split across both.',
          'Time Series Split enforces strictly causal expanding (or rolling) windows: always train on past timestamps and validate on strictly future timestamps, optionally adding a gap/embargo window to prevent lag leakage.',
        ],
        keyConcepts: [
          {
            name: 'When Random K-Fold Breaks',
            detail:
              'Multiple medical scans per patient, repeated transactions per user, or ordered stock prices violate the i.i.d. assumption and inflate CV dramatically.',
          },
          {
            name: 'StratifiedGroupKFold',
            detail:
              'Combines both constraints when you have entity groups AND imbalanced labels (e.g., rare disease across patients with multiple visits).',
          },
          {
            name: 'Expanding vs. Rolling Windows',
            detail:
              'TimeSeriesSplit expands training history each fold; setting max_train_size switches to a sliding fixed window when older regimes go stale.',
          },
        ],
        formulas: [
          {
            label: 'K-Fold Generalization Estimate',
            latex: '\\widehat{\\text{Score}}_{\\text{CV}} = \\frac{1}{K} \\sum_{k=1}^{K} M\\!\\left(y_{\\text{val}}^{(k)},\\; \\hat{f}^{(-k)}(X_{\\text{val}}^{(k)})\\right)',
            note: 'Every preprocessing step (scaling, encoding, feature selection) must fit ONLY inside each training fold.',
          },
        ],
        codeTitle: 'Selecting the Right Cross-Validation Splitter',
        codeSnippet: `from sklearn.model_selection import (
    StratifiedKFold, GroupKFold, StratifiedGroupKFold, TimeSeriesSplit
)

skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
gkf = GroupKFold(n_splits=5)          # pass groups=user_ids to .split(X, y, groups)
sgkf = StratifiedGroupKFold(n_splits=5)
tscv = TimeSeriesSplit(n_splits=5, gap=7)  # 7-step embargo prevents lag leakage

for fold, (tr, va) in enumerate(tscv.split(X_sorted)):
    print(f"Fold {fold}: train={tr[0]}..{tr[-1]} | val={va[0]}..{va[-1]}")`,
        examTraps: [
          'Running shuffle=True on time-series data destroys causality and leaks tomorrow into yesterday.',
          'Fitting StandardScaler, Imputer, or TargetEncoder on the full dataset BEFORE splitting into folds causes preprocessing leakage.',
        ],
        labType: 'evaluation-cv',
      },
      {
        id: 'u2-tuning',
        unitId: 'unit-2',
        order: 3,
        title: 'Hyperparameter Tuning: Grid, Random, Bayesian (Optuna/Hyperopt) & Early Stopping',
        shortTitle: 'Tuning & Optuna',
        summary:
          'Move from brute-force grid search to sample-efficient randomized search and probabilistic Bayesian optimization using Tree-structured Parzen Estimators (TPE) with pruning.',
        durationMin: 150,
        gojoTip:
          'Grid search wastes budget testing irrelevant corners of the search space over and over. Optuna learns from every completed trial and concentrates compute where performance actually peaks.',
        intuition: [
          'Grid Search evaluates the full Cartesian product—exponentially slow in high dimensions. Randomized Search samples independently across ranges, testing far more unique values of the few hyperparameters that actually matter (Bergstra & Bengio, 2012).',
          'Bayesian Optimization builds a probabilistic surrogate model (e.g., Gaussian Process or TPE in Optuna/Hyperopt) mapping hyperparameters to validation score, then picks the next trial maximizing an acquisition function like Expected Improvement (EI).',
          'Early Stopping monitors validation loss per iteration/epoch and halts training once no improvement occurs for `patience` rounds, preventing both wasted compute and overfitting. In Optuna, Pruners kill hopeless trials mid-training.',
        ],
        keyConcepts: [
          {
            name: 'TPE (Tree-structured Parzen Estimator)',
            detail:
              'Used by both Optuna and Hyperopt. Splits past trials into "good" l(x) and "bad" g(x) density distributions and proposes new points maximizing the ratio l(x) / g(x).',
          },
          {
            name: 'Log-Uniform Sampling',
            detail:
              'Sample learning rates, C, and regularization penalties on a log scale (log=True in Optuna) so 0.001–0.01 receives the same density as 0.1–1.0.',
          },
          {
            name: 'Hyperparameter Overfitting',
            detail:
              'Running 1,000 optimization trials against a tiny single validation split can overfit the validation set itself. Use nested CV or verify finalists on a locked holdout test set.',
          },
        ],
        formulas: [
          {
            label: 'Expected Improvement (EI) Acquisition',
            latex: '\\mathrm{EI}(x) = \\mathbb{E}\\!\\left[\\max\\!\\left(0,\\; f^* - f(x)\\right)\\right]',
            note: 'Balances exploitation (low predicted mean) with exploration (high uncertainty).',
          },
          {
            label: 'TPE Density Ratio',
            latex: '\\arg\\max_x \\; \\frac{l(x)}{g(x)} \\quad \\text{where } l(x) = p(x \\mid y < y^*),\\; g(x) = p(x \\mid y \\ge y^*)',
            note: 'Prefers configurations common among top-performing trials and rare among weak ones.',
          },
        ],
        codeTitle: 'Optuna Bayesian Search with Pruning & Log Scales',
        codeSnippet: `import optuna
from sklearn.model_selection import cross_val_score, StratifiedKFold
import lightgbm as lgb

def objective(trial):
    params = {
        "n_estimators": 1000,
        "learning_rate": trial.suggest_float("learning_rate", 1e-3, 0.2, log=True),
        "num_leaves": trial.suggest_int("num_leaves", 15, 127),
        "min_child_samples": trial.suggest_int("min_child_samples", 10, 100),
        "subsample": trial.suggest_float("subsample", 0.6, 1.0),
        "colsample_bytree": trial.suggest_float("colsample_bytree", 0.5, 1.0),
        "reg_lambda": trial.suggest_float("reg_lambda", 1e-3, 20.0, log=True),
    }
    model = lgb.LGBMClassifier(**params, verbose=-1, random_state=42)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    return cross_val_score(model, X_train, y_train, cv=cv, scoring="roc_auc").mean()

study = optuna.create_study(direction="maximize", pruner=optuna.pruners.MedianPruner())
study.optimize(objective, n_trials=40)
print("Best AUC:", study.best_value, study.best_params)`,
        examTraps: [
          'Sampling learning_rate linearly between 0.0001 and 0.3 spends 97% of trials above 0.01—always use log scale.',
          'Reporting the best inner Optuna CV score as unbiased test accuracy causes optimistic selection bias.',
        ],
      },
      {
        id: 'u2-automl',
        unitId: 'unit-2',
        order: 4,
        title: 'AutoML: Practical Use Cases & Real-World Limitations',
        shortTitle: 'AutoML',
        summary:
          'Deploy tools like FLAML, AutoGluon, Auto-sklearn, and H2O AutoML to build rapid strong baselines—and recognize where human ML engineering still matters.',
        durationMin: 60,
        gojoTip:
          'AutoML is an awesome sparring partner for establishing a hard baseline in 10 minutes. It will NOT define the right business metric, stop subtle leakage, or replace thoughtful feature engineering.',
        intuition: [
          'AutoML automates CASH (Combined Algorithm Selection and Hyperparameter optimization), preprocessing pipelines, model training, and automatic stacking/ensembling inside a strict time budget.',
          'In practice, teams run AutoML first to establish an empirical performance ceiling quickly, then invest engineering hours where domain signal beats brute-force tuning (labels, features, deployment constraints).',
        ],
        keyConcepts: [
          {
            name: 'Leading Frameworks',
            detail:
              'AutoGluon (multi-layer stacking, excels on tabular + multimodal), FLAML (frugal cost-aware search, tiny compute), Auto-sklearn (meta-learning + Bayesian optimization), H2O AutoML (enterprise JVM scalability).',
          },
          {
            name: 'Critical Limitations',
            detail:
              'Cannot detect subtle data leakage (future columns, target proxies); struggles with strict latency/memory SLAs (giant ensembles); limited domain-specific feature synthesis; harder governance/interpretability; compute-heavy search.',
          },
          {
            name: 'Best Practice Workflow',
            detail:
              'Clean split + leakage audit FIRST → Run AutoML baseline → Inspect feature importance & errors → Build leaner production model matching SLA.',
          },
        ],
        formulas: [
          {
            label: 'CASH Optimization Problem',
            latex: 'A^*, \\lambda^* = \\arg\\min_{A \\in \\mathcal{A},\\; \\lambda \\in \\Lambda^{(A)}} \\frac{1}{K} \\sum_{k=1}^{K} \\mathcal{L}\\!\\left(A_\\lambda, D_{\\text{train}}^{(k)}, D_{\\text{val}}^{(k)}\\right)',
            note: 'Simultaneously searches model family A and its conditional hyperparameter space Lambda.',
          },
        ],
        codeTitle: 'Fast Cost-Aware AutoML Baseline (FLAML)',
        codeSnippet: `from flaml import AutoML

automl = AutoML()
automl.fit(
    X_train=X_train,
    y_train=y_train,
    task="classification",
    metric="roc_auc",
    time_budget=120,  # seconds
    eval_method="cv",
    n_splits=5,
)
print("Best estimator:", automl.best_estimator)
print("Best config:", automl.best_config)
print("Best CV loss:", automl.best_loss)`,
        examTraps: [
          'Assuming AutoML eliminates the need for domain knowledge or temporal validation splits.',
          'Shipping a 15-model stacked AutoML bundle into a 5ms real-time microservice without distilling or pruning.',
        ],
      },
      {
        id: 'u2-interpretability',
        unitId: 'unit-2',
        order: 5,
        title: 'Model Interpretability: Permutation Importance, SHAP & LIME',
        shortTitle: 'SHAP, LIME & Permutation',
        summary:
          'Crack open black-box ensembles globally and locally using model-agnostic permutation importance, cooperative game-theoretic Shapley values (SHAP), and local linear surrogates (LIME).',
        durationMin: 120,
        gojoTip:
          'Prediction without explanation does not fly in medicine, finance, or debugging. SHAP gives every feature its exact fair credit for pushing a prediction above or below the dataset average.',
        intuition: [
          'Permutation Importance measures global sensitivity: randomly shuffle column j on the validation set and observe how much the metric drops. No retraining needed, immune to cardinality bias—though correlated features can share credit and look smaller.',
          'SHAP (SHapley Additive exPlanations) assigns each feature a local attribution phi_j such that base_value + sum(phi_j) = model(x). It is the unique method satisfying local accuracy, missingness, and consistency. TreeSHAP computes exact values fast for tree ensembles.',
          'LIME (Local Interpretable Model-agnostic Explanations) perturbs a single instance x in its neighborhood, weighs perturbed points by proximity to x, and fits a simple sparse linear model to explain that local boundary.',
        ],
        keyConcepts: [
          {
            name: 'Global vs. Local Explanations',
            detail:
              'Permutation importance & SHAP beeswarm plots explain the whole model globally. SHAP waterfall & LIME explain WHY one specific loan or patient got its exact score.',
          },
          {
            name: 'Correlated Features Caveat',
            detail:
              'Permuting or perturbing one feature independently while freezing a tightly correlated partner creates unrealistic combinations (e.g., height=5ft, weight=280lb athlete profiles). Group correlated features or inspect carefully.',
          },
        ],
        formulas: [
          {
            label: 'Exact Shapley Value Attribution',
            latex: '\\phi_j(x) = \\sum_{S \\subseteq F \\setminus \\{j\\}} \\frac{|S|!\\,(|F|-|S|-1)!}{|F|!} \\Big[f_{S\\cup\\{j\\}}(x_{S\\cup\\{j\\}}) - f_S(x_S)\\Big]',
            note: 'Weighted average marginal contribution of feature j across all subsets S.',
          },
          {
            label: 'Additivity Property (Local Accuracy)',
            latex: 'f(x) = \\phi_0 + \\sum_{j=1}^{M} \\phi_j(x)',
            note: 'Phi_0 is the expected baseline prediction across the background dataset.',
          },
        ],
        codeTitle: 'Permutation Importance + TreeSHAP Waterfall',
        codeSnippet: `from sklearn.inspection import permutation_importance
import shap

# 1. Global validation permutation importance
perm = permutation_importance(model, X_val, y_val, scoring="roc_auc", n_repeats=15, random_state=42)
top_idx = perm.importances_mean.argsort()[::-1][:5]
for i in top_idx:
    print(f"{X_val.columns[i]}: {perm.importances_mean[i]:.4f} +/- {perm.importances_std[i]:.4f}")

# 2. Exact fast local + global explanations with TreeSHAP
explainer = shap.TreeExplainer(model)
shap_values = explainer(X_val)
# shap.plots.beeswarm(shap_values)
# shap.plots.waterfall(shap_values[0])`,
        examTraps: [
          'Running permutation importance on the training set measures memorization instead of generalization.',
          'Confusing LIME stability: repeated LIME runs can fluctuate slightly because of random perturbation sampling, whereas TreeSHAP is deterministic and exact.',
          'Interpreting SHAP attributions as causal effects—they explain the model, not real-world causality.',
        ],
      },
    ],
  },
  {
    id: 'unit-3',
    number: 3,
    title: 'Advanced Data Processing & Feature Engineering',
    hours: 12,
    subtitle: 'Encodings, Imputation, Outliers & Manifolds',
    description:
      'Transform raw messy tables into high-signal geometric representations using power transforms, leak-free target encoding, entity embeddings, MICE/missForest imputation, anomaly detectors, and PCA/t-SNE/UMAP.',
    image: GOJO_ASSETS.unit3,
    accentHex: '#A78BFA',
    topics: [
      {
        id: 'u3-feature-eng',
        unitId: 'unit-3',
        order: 1,
        title: 'Polynomial/Interaction Terms, Log/Box-Cox, Target Encoding & Entity Embeddings',
        shortTitle: 'Feature Engineering & Encoding',
        summary:
          'Capture non-linear synergies, tame skewed distributions with log and Box-Cox transforms, encode high-cardinality categories cleanly with smoothed target encoding, and learn dense entity embeddings.',
        durationMin: 180,
        gojoTip:
          'A sharp feature makes a simple linear model beat a bloated ensemble. Just watch target encoding like a hawk—fit it strictly inside each CV fold with smoothing or leakage will wreck your test score.',
        intuition: [
          'Polynomial and interaction terms (x_1 * x_2, x_1^2) let linear models and shallow trees capture ratios, areas, and synergy effects directly.',
          'Right-skewed metrics (income, latency, counts) compress linear relationships. Log1p and Box-Cox find an optimal power exponent lambda to approximate normality and stabilize variance (homoscedasticity).',
          'One-hot encoding blows up with 10,000 ZIP codes. Target (mean) encoding replaces each category with a smoothed average of the target, blending rare category means toward the global prior. Entity embeddings train compact continuous vectors inside a neural net so similar categories cluster naturally.',
        ],
        keyConcepts: [
          {
            name: 'Box-Cox Constraint',
            detail:
              'Box-Cox strictly requires positive inputs (x > 0). If zeros or negatives exist, shift by a constant or switch to Yeo-Johnson.',
          },
          {
            name: 'Smoothed Out-of-Fold Target Encoding',
            detail:
              'Prevents memorizing rare categories (e.g., 1 row with y=1 would encode as 1.0!). Smoothing parameter m shrinks small-count means toward the global mean y_bar.',
          },
          {
            name: 'Entity Embeddings',
            detail:
              'Widely used in deep tabular models (e.g., store_id, product_id). Rule of thumb for dimension: min(50, ceil(cardinality / 2)).',
          },
        ],
        formulas: [
          {
            label: 'Box-Cox Power Transformation (x > 0)',
            latex: 'y^{(\\lambda)} = \\begin{cases} \\dfrac{x^\\lambda - 1}{\\lambda} & \\lambda \\neq 0 \\\\[6pt] \\ln(x) & \\lambda = 0 \\end{cases}',
            note: 'Lambda is estimated via maximum likelihood on the training fold only.',
          },
          {
            label: 'Smoothed Target (Mean) Encoding',
            latex: 'S_c = \\frac{n_c \\cdot \\bar{y}_c + m \\cdot \\bar{y}_{\\text{global}}}{n_c + m}',
            note: 'When count n_c is small, S_c smoothly falls back to global mean y_bar.',
          },
        ],
        codeTitle: 'Leak-Free TargetEncoder + Box-Cox Pipeline',
        codeSnippet: `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import PowerTransformer, TargetEncoder, PolynomialFeatures
from sklearn.pipeline import Pipeline

preproc = ColumnTransformer([
    ("num", Pipeline([
        ("power", PowerTransformer(method="box-cox")),  # requires strictly > 0
        ("poly", PolynomialFeatures(degree=2, include_bias=False)),
    ]), num_positive_cols),
    ("cat", TargetEncoder(cv=5, smooth="auto", random_state=42), high_card_cat_cols),
])
X_train_t = preproc.fit_transform(X_train, y_train)
X_val_t = preproc.transform(X_val)`,
        examTraps: [
          'Calling Box-Cox on columns containing 0 or negative numbers throws a ValueError—use Yeo-Johnson or log1p.',
          'Computing Target Encoding on the full dataset prior to train/test split creates catastrophic target leakage.',
        ],
        labType: 'processing-outliers',
      },
      {
        id: 'u3-imputation',
        unitId: 'unit-3',
        order: 2,
        title: 'Imputation: Iterative (MICE), k-NN Imputation & missForest',
        shortTitle: 'Advanced Imputation',
        summary:
          'Go beyond naive mean/median fills by modeling relationships across columns with chained equations (MICE), local neighbors (k-NN), and non-parametric random forests (missForest).',
        durationMin: 150,
        gojoTip:
          'Mean imputation collapses variance and erases correlations. Model-based imputation preserves the geometry—and always check whether the missingness flag itself carries signal (MNAR).',
        intuition: [
          'First classify missingness: MCAR (purely random), MAR (depends on observed features), or MNAR (depends on the missing value itself, e.g., high earners hiding salary). Add binary missing-indicator columns when missingness is informative.',
          'k-NN Imputation finds the k most similar rows across non-missing scaled features and averages (often distance-weighted) their values.',
          'Iterative Imputation (MICE — Multivariate Imputation by Chained Equations) models each incomplete column round-robin as a function of all other columns until convergence.',
          'missForest uses Random Forests inside an iterative loop—capturing non-linear interactions, mixed numeric/categorical types, and needing zero feature scaling.',
        ],
        keyConcepts: [
          {
            name: 'Scaling Requirement for k-NN',
            detail:
              'Because k-NN uses Euclidean distance, unscaled features distort neighbor selection. Always scale before KNNImputer.',
          },
          {
            name: 'missForest Advantage',
            detail:
              'Handles arbitrary non-linearities and categoricals simultaneously without distributional assumptions—just slower on massive tables.',
          },
        ],
        formulas: [
          {
            label: 'Distance-Weighted k-NN Imputation',
            latex: '\\hat{x}_{ij} = \\frac{\\sum_{r \\in \\mathcal{N}_k(i)} w_{ir}\\, x_{rj}}{\\sum_{r \\in \\mathcal{N}_k(i)} w_{ir}}, \\qquad w_{ir} = \\frac{1}{d(x_i, x_r) + \\varepsilon}',
            note: 'Closer observed neighbors contribute more heavily to the imputed value.',
          },
        ],
        comparison: {
          headers: ['Method', 'Captures Non-Linearity', 'Needs Scaling', 'Compute Cost'],
          rows: [
            { feature: 'Median / Mode', values: ['No', 'No', 'Instant'] },
            { feature: 'k-NN Imputer', values: ['Local only', 'Yes (mandatory)', 'Medium O(n^2 p)'] },
            { feature: 'Iterative (MICE)', values: ['Linear by default', 'Recommended', 'Medium'] },
            { feature: 'missForest', values: ['Yes (high)', 'No', 'High'] },
          ],
        },
        codeTitle: 'Iterative (MICE) vs. k-NN vs. Tree-Based Imputation',
        codeSnippet: `from sklearn.experimental import enable_iterative_imputer  # noqa
from sklearn.impute import IterativeImputer, KNNImputer
from sklearn.ensemble import ExtraTreesRegressor

# Classic MICE (BayesianRidge linear chained equations)
mice = IterativeImputer(max_iter=15, add_indicator=True, random_state=42)

# missForest-style non-parametric iterative imputation
miss_forest = IterativeImputer(
    estimator=ExtraTreesRegressor(n_estimators=40, random_state=42, n_jobs=-1),
    max_iter=10,
    random_state=42,
)

# Distance-weighted k-NN (always scale first!)
knn_imp = KNNImputer(n_neighbors=5, weights="distance")`,
        examTraps: [
          'Fitting any imputer on train + test combined leaks test distributions into training.',
          'Forgetting to pass add_indicator=True when missingness itself is informative (MAR/MNAR).',
          'Forgetting that tree boosters (XGBoost/LightGBM/CatBoost) natively learn optimal missing-value branch directions.',
        ],
      },
      {
        id: 'u3-outliers',
        unitId: 'unit-3',
        order: 3,
        title: 'Outlier Detection: Robust Z-Scores, Winsorization, Isolation Forest & LOF',
        shortTitle: 'Outlier Detection',
        summary:
          'Detect anomalies cleanly without being masked by extreme values themselves using MAD-based robust z-scores, Winsorization capping, Isolation Forest, and Local Outlier Factor.',
        durationMin: 180,
        gojoTip:
          'Classic mean + standard deviation z-scores get hijacked by the very outliers you are trying to catch! Median and MAD refuse to flinch.',
        intuition: [
          'Robust Z-Score swaps mean for median and standard deviation for MAD (Median Absolute Deviation), scaled by 0.6745 so it matches standard deviation on a normal curve. Values with |M_i| > 3.5 are flagged cleanly.',
          'Winsorization replaces extreme tails (e.g., below 1st or above 99th percentile) with the percentile boundary itself—preserving row count while stopping leverage distortion in linear/NN models.',
          'Isolation Forest isolates anomalies with random axis-aligned cuts. Because outliers sit far from dense crowds, they require far FEWER splits (shorter average path length h(x)) to isolate.',
          'Local Outlier Factor (LOF) compares a point’s local reachability density against the average density of its k nearest neighbors—catching local anomalies hiding next to dense clusters.',
        ],
        keyConcepts: [
          {
            name: 'Global vs. Local Outliers',
            detail:
              'Isolation Forest excels at global tabular anomalies in O(n log n) time. LOF shines when data contains clusters of wildly different densities (e.g., sparse rural vs. dense city transactions).',
          },
          {
            name: 'Never Blindly Drop Outliers',
            detail:
              'Always ask: sensor glitch (fix/winsorize) or genuine rare event (fraud, equipment failure — keep as signal!)?',
          },
        ],
        formulas: [
          {
            label: 'Modified (Robust) Z-Score via MAD',
            latex: 'M_i = \\frac{0.6745\\,(x_i - \\tilde{x})}{\\mathrm{MAD}}, \\qquad \\mathrm{MAD} = \\mathrm{median}(|x_i - \\tilde{x}|)',
            note: 'Flag |M_i| > 3.5 (Iglewicz & Hoaglin rule).',
          },
          {
            label: 'Isolation Forest Anomaly Score',
            latex: 's(x, n) = 2^{-\\frac{E[h(x)]}{c(n)}}',
            note: 'Score -> 1 when path length E[h(x)] is tiny (easy to isolate = outlier); ~0.5 is normal.',
          },
          {
            label: 'Local Outlier Factor (LOF)',
            latex: '\\mathrm{LOF}_k(x) = \\frac{\\frac{1}{k}\\sum_{o \\in N_k(x)} \\mathrm{lrd}_k(o)}{\\mathrm{lrd}_k(x)}',
            note: 'LOF ~ 1 means similar density to neighbors; LOF >> 1 indicates a local outlier.',
          },
        ],
        codeTitle: 'Robust Z-Score, Winsorization, Isolation Forest & LOF',
        codeSnippet: `import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor

# 1. Robust Z-score
med = np.median(x)
mad = np.median(np.abs(x - med)) + 1e-9
robust_z = 0.6745 * (x - med) / mad

# 2. Winsorization (compute quantiles on TRAIN only!)
lo, hi = np.quantile(X_train_col, [0.01, 0.99])
X_train_cap = np.clip(X_train_col, lo, hi)
X_val_cap = np.clip(X_val_col, lo, hi)

# 3. Isolation Forest & LOF (-1 = outlier, 1 = inlier)
iso = IsolationForest(contamination=0.02, random_state=42).fit_predict(X_train)
lof = LocalOutlierFactor(n_neighbors=20, contamination=0.02).fit_predict(X_train_scaled)`,
        examTraps: [
          'Using standard z-score (x - mean)/std on small skewed samples suffers from masking: one giant outlier blows up std and hides itself.',
          'Computing Winsorization clipping bounds on train + test combined leaks tail information.',
        ],
        labType: 'processing-outliers',
      },
      {
        id: 'u3-dim-reduction',
        unitId: 'unit-3',
        order: 4,
        title: 'Dimensionality Reduction: PCA, t-SNE & UMAP for Manifold Insight',
        shortTitle: 'PCA, t-SNE & UMAP',
        summary:
          'Compress correlated linear dimensions with PCA, and uncover non-linear cluster manifolds in 2D/3D using t-SNE and UMAP—while avoiding classic visual misinterpretations.',
        durationMin: 210,
        gojoTip:
          'PCA preserves global straight-line variance. t-SNE and UMAP unfold curved manifolds so local neighborhoods stay close—just never trust cluster sizes or long-range gaps in t-SNE literally!',
        intuition: [
          'PCA computes orthogonal principal axes (eigenvectors of the covariance matrix) capturing maximum global variance. Fast, linear, invertible, deterministic, and ideal as a preprocessing step before ML models.',
          't-SNE converts pairwise Euclidean distances into Gaussian neighborhood probabilities in high-D and Student-t probabilities in 2D, minimizing KL divergence. Because Student-t has heavy tails, it prevents the crowding problem and reveals crisp local clusters.',
          'UMAP builds a fuzzy topological Riemannian graph in high-D and optimizes a cross-entropy layout in low-D. It preserves BOTH local neighborhoods and more global structure than t-SNE, runs dramatically faster, and supports `.transform()` on unseen test points.',
        ],
        keyConcepts: [
          {
            name: 't-SNE Perplexity',
            detail:
              'Roughly sets the effective number of local neighbors (typically 5–50). Too low fragments clusters into confetti; too high blurs fine structure.',
          },
          {
            name: 'UMAP n_neighbors & min_dist',
            detail:
              'n_neighbors balances local (low) vs. global (high) topology. min_dist controls how tightly packed points sit visually (0.0–0.1 for crisp clusters; 0.5+ for spread).',
          },
          {
            name: 'PCA Always Needs Scaling',
            detail:
              'Without StandardScaler, a column measured in millimeters outweighs one measured in kilometers purely due to larger variance.',
          },
        ],
        formulas: [
          {
            label: 'PCA Variance Maximization (Eigenproblem)',
            latex: '\\Sigma v_k = \\lambda_k v_k, \\qquad \\text{Explained Var Ratio}_k = \\frac{\\lambda_k}{\\sum_{j=1}^p \\lambda_j}',
            note: 'Choose smallest k whose cumulative explained variance exceeds target (e.g., 95%).',
          },
          {
            label: 't-SNE KL Divergence Objective',
            latex: 'C = \\mathrm{KL}(P \\| Q) = \\sum_{i \\neq j} p_{ij} \\log \\frac{p_{ij}}{q_{ij}}',
            note: 'Asymmetric KL penalizes placing true neighbors far apart more than placing distant points together.',
          },
        ],
        comparison: {
          headers: ['Method', 'Linear?', 'Global Structure', 'Transform New Data'],
          rows: [
            { feature: 'PCA', values: ['Yes', 'Preserved exactly', 'Yes (.transform)'] },
            { feature: 't-SNE', values: ['No (manifold)', 'Weak / distorted', 'No (transductive)'] },
            { feature: 'UMAP', values: ['No (manifold)', 'Better preserved', 'Yes (.transform)'] },
          ],
        },
        codeTitle: 'PCA -> t-SNE / UMAP Visualization Workflow',
        codeSnippet: `from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
# pip install umap-learn
import umap

X_s = StandardScaler().fit_transform(X_train)

# 1. Retain 95% variance with PCA
pca = PCA(n_components=0.95, random_state=42)
X_pca = pca.fit_transform(X_s)

# 2. High-D pre-reduction speeds up t-SNE
X_tsne = TSNE(n_components=2, perplexity=30, learning_rate="auto", init="pca", random_state=42).fit_transform(X_pca)

# 3. UMAP preserves local + more global manifold structure
reducer = umap.UMAP(n_neighbors=15, min_dist=0.1, random_state=42)
X_umap = reducer.fit_transform(X_s)`,
        examTraps: [
          'Reading the distance between two separated clusters on a t-SNE plot as a true measure of dissimilarity.',
          'Running PCA on unscaled features with mixed units.',
          'Calling fit_transform on train+test with t-SNE—it has no out-of-sample transform method in scikit-learn.',
        ],
      },
    ],
  },
  {
    id: 'unit-4',
    number: 4,
    title: 'Feature Selection & Complex Data Transformations',
    hours: 13,
    subtitle: 'Selection, Time-Series & Interactive Dashboards',
    description:
      'Prune redundant noise with Filter, Wrapper, and Embedded methods, apply higher-order quantile/power transforms, engineer leak-free time-series features, and build interactive dashboards in Plotly and Bokeh.',
    image: GOJO_ASSETS.unit4,
    accentHex: '#34D399',
    topics: [
      {
        id: 'u4-feature-selection',
        unitId: 'unit-4',
        order: 1,
        title: 'Filter, Wrapper & Embedded Feature Selection',
        shortTitle: 'Feature Selection',
        summary:
          'Systematically eliminate irrelevant and collinear columns using Filter statistics, Wrapper loops (RFE, Boruta), and Embedded regularization (Lasso, Ridge, ElasticNet, SHAP).',
        durationMin: 210,
        gojoTip:
          'More features do not equal smarter models—past the signal point, extra columns only add curse-of-dimensionality noise and training cost. Cut cleanly inside CV.',
        intuition: [
          'Filter methods score each feature independently of the model—blazing fast for initial pruning from 5,000 columns down to 300. Includes Pearson/Spearman correlation, Chi-squared (non-negative categoricals), Mutual Information (non-linear dependencies), and ANOVA F-test.',
          'Wrapper methods actually train models on subsets to capture feature interactions. RFE (Recursive Feature Elimination) repeatedly trains and drops the weakest column. Boruta compares real features against shuffled "shadow" duplicates using a Random Forest, keeping every genuinely ALL-relevant feature.',
          'Embedded methods perform selection simultaneously during training: Lasso (L1) drives weak coefficients cleanly to exact zero; Ridge (L2) shrinks correlated groups evenly; ElasticNet blends both; SHAP selection ranks true marginal impact across non-linear ensembles.',
        ],
        keyConcepts: [
          {
            name: 'All-Relevant vs. Minimal-Optimal',
            detail:
              'Lasso/RFE seek a minimal compact subset (arbitrarily dropping one of two collinear gems). Boruta finds ALL features statistically better than random shadow noise.',
          },
          {
            name: 'Mutual Information vs. Correlation',
            detail:
              'Pearson correlation misses quadratic/circular relationships (y = x^2 has corr = 0!). Mutual Information captures arbitrary non-linear statistical dependence.',
          },
          {
            name: 'ElasticNet Advantage',
            detail:
              'When p > n or features are heavily correlated, Lasso picks one randomly; adding an L2 penalty stabilizes group selection.',
          },
        ],
        formulas: [
          {
            label: 'ElasticNet Regularized Objective',
            latex: '\\min_\\beta \\; \\frac{1}{2n}\\|y - X\\beta\\|_2^2 + \\alpha\\!\\left(\\rho\\|\\beta\\|_1 + \\frac{1 - \\rho}{2}\\|\\beta\\|_2^2\\right)',
            note: 'rho = 1 reduces to Lasso (sparse L1); rho = 0 reduces to Ridge (smooth L2).',
          },
          {
            label: 'Mutual Information',
            latex: 'I(X; Y) = \\sum_{x,y} p(x,y) \\log\\frac{p(x,y)}{p(x)p(y)}',
            note: 'I(X; Y) = 0 iff X and Y are strictly independent.',
          },
          {
            label: 'Chi-Squared Independence Statistic',
            latex: '\\chi^2 = \\sum \\frac{(O - E)^2}{E}',
            note: 'Requires non-negative features (e.g., counts, one-hot indicators, TF-IDF).',
          },
        ],
        comparison: {
          headers: ['Family', 'Methods', 'Catches Interactions', 'Speed'],
          rows: [
            { feature: 'Filter', values: ['Corr, chi2, MI, ANOVA F', 'No (univariate)', 'Fastest'] },
            { feature: 'Wrapper', values: ['RFE, RFECV, Boruta', 'Yes', 'Slow (retrains)'] },
            { feature: 'Embedded', values: ['Lasso, Ridge, ElasticNet, SHAP', 'Model-dependent', 'Fast–Medium'] },
          ],
        },
        codeTitle: 'Filter (MI/ANOVA) + Wrapper (RFE) + Embedded (ElasticNet)',
        codeSnippet: `from sklearn.feature_selection import SelectKBest, mutual_info_classif, RFE
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier

# 1. Filter: mutual information (handles non-linear signal)
mi_sel = SelectKBest(score_func=mutual_info_classif, k=20).fit(X_train, y_train)

# 2. Wrapper: Recursive Feature Elimination
rfe = RFE(estimator=RandomForestClassifier(n_estimators=100, random_state=42), n_features_to_select=15)
rfe.fit(X_train, y_train)

# 3. Embedded: L1/ElasticNet sparse logistic regression (requires scaling!)
elastic = LogisticRegression(penalty="elasticnet", solver="saga", l1_ratio=0.5, C=0.5, max_iter=2000)
elastic.fit(X_train_scaled, y_train)
kept = X_train.columns[elastic.coef_[0] != 0]`,
        examTraps: [
          'Running feature selection on the ENTIRE dataset before CV leaks target correlation and inflates validation AUC.',
          'Applying Chi-Squared (chi2) test to standardized negative values raises a ValueError.',
          'Forgetting Ridge (L2) does NOT set coefficients to exact zero—only Lasso (L1) and ElasticNet induce sparsity.',
        ],
        labType: 'selection-timeseries',
      },
      {
        id: 'u4-transforms',
        unitId: 'unit-4',
        order: 2,
        title: 'Higher-Order Polynomial, Interaction, Quantile & Power Transforms',
        shortTitle: 'Quantile & Power Transforms',
        summary:
          'Map awkward multi-modal or heavy-tailed distributions onto clean uniform or Gaussian coordinates using QuantileTransformer, Yeo-Johnson, Box-Cox, and spline/polynomial expansions.',
        durationMin: 180,
        gojoTip:
          'QuantileTransformer forces even the wildest skewed histogram into a pristine Gaussian bell curve—awesome for SVMs and neural networks, just remember it compresses true outlier distances.',
        intuition: [
          'Higher-order polynomials (degree 2–3) and interaction-only terms (interaction_only=True) generate non-linear decision surfaces for linear models without quadratic blow-up when kept selective.',
          'Power Transforms (Box-Cox for x > 0, Yeo-Johnson for any real x including 0 and negatives) estimate a single monotonic parameter lambda maximizing normality via MLE—preserving relative spacing between outliers.',
          'QuantileTransformer replaces raw values with their empirical percentile rank and optionally maps them through the inverse Gaussian CDF (output_distribution="normal"). It is maximally robust to outliers.',
        ],
        keyConcepts: [
          {
            name: 'Yeo-Johnson vs. Box-Cox',
            detail:
              'Yeo-Johnson gracefully transforms negative values and zeros without adding arbitrary offsets; Box-Cox is strictly positive.',
          },
          {
            name: 'QuantileTransformer Trade-off',
            detail:
              'Wipes out extreme outlier spikes cleanly, making gradient descent smooth—but can distort linear correlations and genuine extreme magnitudes.',
          },
          {
            name: 'Combinatorial Feature Explosion',
            detail:
              'With 50 features, degree=3 PolynomialFeatures creates 23,425 columns! Apply only to top selected numeric signals or use interaction_only=True.',
          },
        ],
        formulas: [
          {
            label: 'Yeo-Johnson (x < 0 branch)',
            latex: 'y^{(\\lambda)} = \\begin{cases} -\\dfrac{(-x+1)^{2-\\lambda}-1}{2-\\lambda} & \\lambda \\neq 2 \\\\[6pt] -\\ln(-x+1) & \\lambda = 2 \\end{cases}',
            note: 'Uses standard Box-Cox-like power law shifted to (x+1) when x >= 0.',
          },
          {
            label: 'Gaussian Quantile Mapping',
            latex: 'z_i = \\Phi^{-1}\\!\\left(\\hat{F}_n(x_i)\\right)',
            note: 'F_hat is empirical CDF rank; Phi^-1 is standard normal quantile function.',
          },
        ],
        codeTitle: 'Interaction-Only Polynomial + Quantile & Yeo-Johnson',
        codeSnippet: `from sklearn.preprocessing import PolynomialFeatures, QuantileTransformer, PowerTransformer

# Keep interactions selective to avoid combinatorial explosion
poly_inter = PolynomialFeatures(degree=2, interaction_only=True, include_bias=False)

# Handles negative values & zeros seamlessly
yj = PowerTransformer(method="yeo-johnson", standardize=True)

# Non-parametric mapping to standard normal distribution
qt = QuantileTransformer(n_quantiles=500, output_distribution="normal", random_state=42)

X_num_yj = yj.fit_transform(X_train_num)
X_num_qt = qt.fit_transform(X_train_num)`,
        examTraps: [
          'Applying degree=3 PolynomialFeatures blindly to 100 columns blows up RAM instantly.',
          'QuantileTransformer collapses exact ties and alters real distances between extreme points (which may hurt anomaly detection).',
        ],
      },
      {
        id: 'u4-timeseries',
        unitId: 'unit-4',
        order: 3,
        title: 'Time-Series Transforms: Lag Features, Rolling Statistics & Differencing',
        shortTitle: 'Time-Series Features',
        summary:
          'Turn ordered sequential series into supervised tabular matrices with causal lag shifts, rolling/expanding window stats, and differencing for stationarity—without leaking a single future row.',
        durationMin: 180,
        gojoTip:
          'One rule above everything in time series: shift FIRST, roll SECOND! Computing a rolling mean on unshifted y_t silently leaks the exact target answer you are trying to predict.',
        intuition: [
          'Lag features feed past values directly as tabular columns (e.g., y_{t-1}, y_{t-7}, y_{t-28}), letting XGBoost or LightGBM learn autocorrelation and weekly/monthly seasonality.',
          'Rolling statistics (mean, std, min, max, EMA) summarize recent momentum and volatility over a trailing window. Always apply `.shift(1)` before `.rolling(w)` when summarizing the target variable.',
          'Differencing removes trends and seasonal drift to achieve stationarity (constant mean and variance): 1st-order differencing y_t - y_{t-1} removes linear trend; seasonal differencing y_t - y_{t-s} removes repeating cycles.',
        ],
        keyConcepts: [
          {
            name: 'Always Check Stationarity (ADF Test)',
            detail:
              'Tree models cannot extrapolate unbounded trends directly. Differencing the target (predicting change delta_y) lets tree ensembles forecast new all-time highs accurately.',
          },
          {
            name: 'Grouped Entity Shifts',
            detail:
              'With multi-store or multi-stock panels, ALWAYS call `.groupby("entity_id")["sales"].shift(1)` so store A’s last day never leaks into store B’s first day!',
          },
          {
            name: 'EMA vs. Simple Rolling Mean',
            detail:
              'Exponential Moving Average (ewm) weights recent observations heavier and responds faster to regime shifts without harsh window drop-off.',
          },
        ],
        formulas: [
          {
            label: 'First-Order & Seasonal Differencing',
            latex: '\\Delta y_t = y_t - y_{t-1}, \\qquad \\Delta_s y_t = y_t - y_{t-s}',
            note: 'Common s: 7 (daily data, weekly cycle), 12 (monthly data, yearly cycle).',
          },
          {
            label: 'Causal Rolling Mean (Length w)',
            latex: '\\bar{y}_{t,w} = \\frac{1}{w} \\sum_{i=1}^{w} y_{t-i}',
            note: 'Notice summation begins at i = 1 (t - 1), strictly excluding y_t!',
          },
        ],
        codeTitle: 'Leak-Free Lag, Rolling & Differenced Features (pandas)',
        codeSnippet: `df = df.sort_values(["store_id", "date"]).copy()
g = df.groupby("store_id")["sales"]

# Lag features
df["lag_1"] = g.shift(1)
df["lag_7"] = g.shift(7)
df["lag_28"] = g.shift(28)

# CRITICAL: shift(1) BEFORE rolling() so current target y_t is excluded
shifted = g.shift(1)
df["roll_mean_7"] = shifted.groupby(df["store_id"]).transform(lambda s: s.rolling(7).mean())
df["roll_std_7"] = shifted.groupby(df["store_id"]).transform(lambda s: s.rolling(7).std())
df["ema_14"] = shifted.groupby(df["store_id"]).transform(lambda s: s.ewm(span=14).mean())

# Differencing for stationarity (predict change from t-1 to t)
df["diff_1"] = g.diff(1)
df["seasonal_diff_7"] = g.diff(7)`,
        examTraps: [
          'Forgetting .shift(1) before .rolling(7).mean() on the target column causes massive leakage.',
          'Sorting rows inconsistently or forgetting groupby("entity") bleeds one entity’s tail into the next entity’s start.',
          'Evaluating with random K-Fold instead of TimeSeriesSplit.',
        ],
        labType: 'selection-timeseries',
      },
      {
        id: 'u4-dashboards',
        unitId: 'unit-4',
        order: 4,
        title: 'Interactive Dashboards Using Plotly & Bokeh',
        shortTitle: 'Plotly & Bokeh Dashboards',
        summary:
          'Turn static notebook plots into expressive, linked, interactive web dashboards using Plotly Express/Graph Objects/Dash and Bokeh figures, ColumnDataSource, and CustomJS/Server callbacks.',
        durationMin: 210,
        gojoTip:
          'A model is only as persuasive as the clarity of its visual story. Use Plotly when you want fast polished 3D/geo/Dash apps; use Bokeh when you want ultra-crisp linked streaming views in the browser.',
        intuition: [
          'Plotly builds declarative JSON specs rendered by Plotly.js (WebGL/SVG). Plotly Express creates rich charts in one line; Dash wraps them with reactive Python callbacks for full web analytics apps.',
          'Bokeh builds an object model backed by ColumnDataSource. Sharing the same ColumnDataSource across multiple charts creates instant linked brushing/selection in the browser without round-tripping to Python.',
        ],
        keyConcepts: [
          {
            name: 'Plotly Express vs. Graph Objects vs. Dash',
            detail:
              'px.* is concise and tidy-data friendly; go.* gives pixel-level layout/subplot control; Dash binds dropdowns/sliders to live Python callbacks.',
          },
          {
            name: 'Bokeh ColumnDataSource & Linked Brushing',
            detail:
              'Bind two figures (e.g., PCA scatter + histogram) to one ColumnDataSource. Selecting points with the BoxSelect tool automatically highlights them in every linked plot.',
          },
          {
            name: 'WebGL for Large Datasets',
            detail:
              'Both Plotly (scattergl) and Bokeh (output_backend="webgl") smoothly render 50k–200k points where plain SVG would lag.',
          },
        ],
        formulas: [
          {
            label: 'Reactive Callback Dataflow',
            latex: '\\text{UI Control State} \\xrightarrow{\\text{Callback}} \\text{Filtered DataFrame} \\xrightarrow{\\text{JSON Spec}} \\text{Browser Canvas / WebGL}',
            note: 'In Bokeh CustomJS, callbacks run purely client-side inside the standalone HTML file.',
          },
        ],
        comparison: {
          headers: ['Aspect', 'Plotly (+ Dash)', 'Bokeh'],
          rows: [
            { feature: 'Learning Curve', values: ['Very low with Plotly Express', 'Moderate (explicit tools/sources)'] },
            { feature: '3D & Map Support', values: ['Built-in, best-in-class', 'Mostly 2D (pair with HoloViews)'] },
            { feature: 'Linked Brushing', values: ['Via Dash callbacks / FigureWidget', 'Native via shared ColumnDataSource'] },
            { feature: 'Large Streaming Data', values: ['Good (scattergl)', 'Excellent (patch/stream + WebGL)'] },
          ],
        },
        codeTitle: 'Side-by-Side: Plotly Express & Bokeh Linked Selection',
        codeSnippet: `# --- Plotly Express Interactive Dashboard Snippet ---
import plotly.express as px
fig = px.scatter(
    df, x="pc1", y="pc2", color="cluster",
    hover_data=["customer_id", "auc_score", "amount"],
    render_mode="webgl", template="plotly_dark",
    title="UMAP / PCA Manifold Explorer"
)
fig.show()

# --- Bokeh Linked Brushing with Shared ColumnDataSource ---
from bokeh.plotting import figure, show
from bokeh.layouts import row
from bokeh.models import ColumnDataSource, HoverTool

src = ColumnDataSource(df)
p1 = figure(width=420, height=340, tools="pan,box_select,lasso_select,reset", title="PCA Space")
p1.scatter("pc1", "pc2", source=src, size=7, alpha=0.8, color="#38bdf8")
p1.add_tools(HoverTool(tooltips=[("ID", "@customer_id"), ("Loss", "@loss{0.000}")]))

p2 = figure(width=420, height=340, tools="pan,box_select,reset", title="Residual vs Pred")
p2.scatter("y_pred", "residual", source=src, size=7, alpha=0.8, color="#a78bfa")
show(row(p1, p2))`,
        examTraps: [
          'Rendering 100,000 points with standard SVG scatter freezes the browser—switch to render_mode="webgl" or Bokeh WebGL backend.',
          'Forgetting that Plotly Express expects tidy long-format DataFrames for cleanest color/facet grouping.',
        ],
        labType: 'plotly-bokeh',
      },
    ],
  },
];

export const ALL_TOPICS = COURSE_UNITS.flatMap((u) => u.topics);
export const TOTAL_COURSE_HOURS = COURSE_UNITS.reduce((acc, u) => acc + u.hours, 0);
export const TOTAL_TOPIC_COUNT = ALL_TOPICS.length;

export function getUnitById(id: string) {
  return COURSE_UNITS.find((u) => u.id === id);
}

export function getTopicById(id: string) {
  return ALL_TOPICS.find((t) => t.id === id);
}
