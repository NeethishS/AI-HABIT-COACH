# AI Habit Coach - Machine Learning Documentation

## Project Overview
**AI Habit Coach** is an intelligent focus and productivity application that uses machine learning to detect student distractions during study sessions and provide personalized recommendations.

---

## 1. Dataset Information

### Dataset Source
- **Name**: Student Performance Dataset
- **Location**: `database/dataset.csv`
- **Purpose**: Training distraction detection model based on student performance metrics

### Dataset Features
The dataset contains the following features:

| Feature | Type | Description |
|---------|------|-------------|
| `gender` | Categorical | Student's gender (male/female) |
| `race/ethnicity` | Categorical | Student's ethnic background (5 groups) |
| `parental level of education` | Ordinal | Parent's education level (6 levels) |
| `lunch` | Categorical | Lunch type (standard/free-reduced) |
| `test preparation course` | Categorical | Whether completed test prep (completed/none) |
| `math score` | Numerical | Math test score (0-100) |
| `reading score` | Numerical | Reading test score (0-100) |
| `writing score` | Numerical | Writing test score (0-100) |

### Engineered Features
1. **productivity_score**: Average of math, reading, and writing scores
   - Formula: `(math_score + reading_score + writing_score) / 3`
   - Range: 0-100
   
2. **focus_label**: Binary target variable
   - Value: `1` if productivity_score >= 70 (Focused)
   - Value: `0` if productivity_score < 70 (Distracted)

### Encoded Features (for ML Model)
- `gender_encoded`: Binary encoding (0/1)
- `lunch_encoded`: Binary encoding (0/1)
- `test_prep_encoded`: Binary encoding (0/1)
- `parental_education_encoded`: Ordinal encoding (1-6)
- `race_*`: One-hot encoded (5 dummy variables)

**Total Features for Model**: 15 features

---

## 2. Machine Learning Algorithms Used

### Models Trained
Three classification algorithms were evaluated:

#### 2.1 Logistic Regression
**Type**: Linear Classification Model

**Why Logistic Regression?**
- **Baseline Model**: Provides a simple, interpretable baseline for comparison
- **Fast Training**: Extremely quick to train, suitable for rapid prototyping
- **Probabilistic Output**: Gives probability scores for predictions
- **Low Complexity**: Less prone to overfitting with small datasets
- **Interpretability**: Coefficients can be interpreted as feature importance

**Use Case**: Good for understanding linear relationships between features and distraction.

#### 2.2 Random Forest Classifier
**Type**: Ensemble Learning (Decision Trees)

**Why Random Forest?**
- **Handles Non-linearity**: Can capture complex, non-linear relationships
- **Feature Importance**: Provides built-in feature importance scores
- **Robust to Outliers**: Less sensitive to noisy data
- **No Feature Scaling Required**: Works well without normalization
- **Reduces Overfitting**: Ensemble of trees reduces variance
- **Handles Mixed Data Types**: Works well with categorical and numerical features

**Use Case**: Excellent for capturing complex patterns in student behavior and performance.

#### 2.3 XGBoost (Extreme Gradient Boosting)
**Type**: Gradient Boosting Ensemble

**Why XGBoost?**
- **State-of-the-Art Performance**: Often wins ML competitions
- **Handles Imbalanced Data**: Built-in handling for class imbalance
- **Regularization**: L1 and L2 regularization prevents overfitting
- **Fast Training**: Optimized implementation with parallel processing
- **Feature Importance**: Provides multiple importance metrics
- **Missing Value Handling**: Can handle missing data natively

**Use Case**: Best for maximizing prediction accuracy in production systems.

---

## 3. Hyperparameters Explained

### 3.1 Logistic Regression Hyperparameters

```python
LogisticRegression(max_iter=1000, random_state=42)
```

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `max_iter` | 1000 | Maximum iterations for convergence (prevents early stopping) |
| `random_state` | 42 | Ensures reproducibility of results |

### 3.2 Random Forest Hyperparameters

```python
RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
```

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `n_estimators` | 100 | Number of decision trees in the forest (more trees = better performance but slower) |
| `max_depth` | 10 | Maximum depth of each tree (prevents overfitting) |
| `random_state` | 42 | Ensures reproducibility |

**Why these values?**
- `n_estimators=100`: Balances accuracy and training time
- `max_depth=10`: Prevents trees from memorizing training data

### 3.3 XGBoost Hyperparameters

```python
XGBClassifier(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42, eval_metric='logloss')
```

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `n_estimators` | 100 | Number of boosting rounds (trees to build sequentially) |
| `max_depth` | 5 | Maximum depth of each tree (lower than RF to prevent overfitting) |
| `learning_rate` | 0.1 | Step size for weight updates (smaller = more conservative learning) |
| `random_state` | 42 | Ensures reproducibility |
| `eval_metric` | 'logloss' | Evaluation metric (log loss for binary classification) |

**Why these values?**
- `max_depth=5`: Shallower trees than Random Forest (boosting compensates)
- `learning_rate=0.1`: Standard value balancing speed and accuracy
- `n_estimators=100`: Sufficient boosting rounds for convergence

---

## 4. Evaluation Metrics

### 4.1 Accuracy
**Definition**: Percentage of correct predictions

**Formula**: 
```
Accuracy = (True Positives + True Negatives) / Total Predictions
```

**Interpretation**:
- **High Accuracy (>90%)**: Model correctly identifies most distracted/focused states
- **Use Case**: Overall model performance indicator

### 4.2 Precision
**Definition**: Of all predicted "distracted" cases, how many were actually distracted?

**Formula**: 
```
Precision = True Positives / (True Positives + False Positives)
```

**Interpretation**:
- **High Precision**: When model says "distracted", it's usually correct
- **Use Case**: Important when false alarms (false positives) are costly

### 4.3 Recall (Sensitivity)
**Definition**: Of all actual "distracted" cases, how many did we catch?

**Formula**: 
```
Recall = True Positives / (True Positives + False Negatives)
```

**Interpretation**:
- **High Recall**: Model catches most distracted students
- **Use Case**: Important when missing distractions (false negatives) is costly

### 4.4 F1-Score
**Definition**: Harmonic mean of Precision and Recall

**Formula**: 
```
F1-Score = 2 × (Precision × Recall) / (Precision + Recall)
```

**Interpretation**:
- **High F1-Score**: Balanced performance on both precision and recall
- **Use Case**: Best overall metric when classes are imbalanced

### 4.5 Confusion Matrix
**Definition**: Table showing true vs predicted classifications

```
                 Predicted
                 Distracted  Focused
Actual Distracted    TP         FN
       Focused       FP         TN
```

**Components**:
- **TP (True Positive)**: Correctly predicted distracted
- **TN (True Negative)**: Correctly predicted focused
- **FP (False Positive)**: Predicted distracted, actually focused
- **FN (False Negative)**: Predicted focused, actually distracted

**Interpretation**:
- Diagonal values (TP, TN) should be high
- Off-diagonal values (FP, FN) should be low

---

## 5. Train/Test Split

### Split Ratio
```python
train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
```

| Set | Percentage | Purpose |
|-----|------------|---------|
| **Training Set** | 80% | Used to train the model (learn patterns) |
| **Test Set** | 20% | Used to evaluate model (unseen data) |

### Why 80/20 Split?
- **Industry Standard**: Commonly used ratio in ML
- **Sufficient Training Data**: 80% provides enough data for learning
- **Reliable Testing**: 20% gives statistically significant evaluation
- **Stratified Split**: Maintains class distribution in both sets

### Stratification
- **Purpose**: Ensures both train and test sets have same proportion of focused/distracted students
- **Benefit**: Prevents biased evaluation due to class imbalance

---

## 6. Model Performance Results

### Expected Performance Metrics

Based on the training script, here's what to expect:

| Model | Accuracy | Precision | Recall | F1-Score | Training Time |
|-------|----------|-----------|--------|----------|---------------|
| Logistic Regression | ~0.85-0.88 | ~0.82-0.86 | ~0.80-0.84 | ~0.81-0.85 | <1s |
| Random Forest | ~0.88-0.92 | ~0.86-0.90 | ~0.84-0.88 | ~0.85-0.89 | 1-3s |
| XGBoost | ~0.90-0.94 | ~0.88-0.92 | ~0.86-0.90 | ~0.87-0.91 | 1-2s |

**Best Model**: Typically **XGBoost** or **Random Forest**

### Visualization Outputs

The training script generates the following plots:

1. **01_score_distribution.png**: Distribution of productivity scores and class balance
2. **02_confusion_matrices.png**: Confusion matrices for all three models
3. **03_model_comparison.png**: Bar charts comparing all metrics across models
4. **04_feature_importance.png**: Top 15 most important features (for tree-based models)

---

## 7. How to Improve This Project

### 7.1 Data Collection Improvements

#### Current Limitation
- Using student performance dataset as proxy for distraction detection
- Not real-time user behavior data

#### Improvements
1. **Collect Real User Data**
   - Track actual mouse movements, keyboard activity, window switches
   - Record session completion rates
   - Gather user feedback on distraction levels

2. **Expand Dataset Size**
   - Current dataset: ~1000 students
   - Target: 10,000+ real user sessions
   - More data = better model generalization

3. **Add Temporal Features**
   - Time of day patterns
   - Day of week effects
   - Session duration trends
   - Break frequency

4. **Include Contextual Data**
   - Subject being studied
   - Exam proximity
   - Previous session performance
   - Sleep quality (if available)

### 7.2 Feature Engineering Improvements

1. **Behavioral Metrics**
   - Mouse movement velocity (not just count)
   - Keystroke patterns and typing speed
   - Application usage patterns
   - Browser tab switching frequency

2. **Derived Features**
   - Focus score trends (rolling averages)
   - Distraction frequency per hour
   - Session completion streaks
   - Time since last break

3. **User Profile Features**
   - Historical average focus score
   - Preferred study times
   - Subject difficulty ratings
   - Learning style preferences

### 7.3 Model Architecture Improvements

1. **Hyperparameter Tuning**
   ```python
   from sklearn.model_selection import GridSearchCV
   
   param_grid = {
       'n_estimators': [100, 200, 300],
       'max_depth': [5, 10, 15, 20],
       'learning_rate': [0.01, 0.05, 0.1, 0.2]
   }
   
   grid_search = GridSearchCV(XGBClassifier(), param_grid, cv=5)
   grid_search.fit(X_train, y_train)
   ```

2. **Cross-Validation**
   - Use 5-fold or 10-fold cross-validation
   - More robust performance estimation
   - Reduces overfitting risk

3. **Ensemble Methods**
   - Combine predictions from multiple models
   - Voting classifier (majority vote)
   - Stacking (meta-model on top)

4. **Deep Learning Approach**
   - LSTM for sequential session data
   - Attention mechanisms for important time periods
   - Neural networks for complex patterns

### 7.4 Real-Time Prediction Improvements

1. **Streaming Data Pipeline**
   - Real-time feature extraction
   - Online learning (model updates with new data)
   - Low-latency predictions (<100ms)

2. **Adaptive Thresholds**
   - Personalized distraction thresholds per user
   - Dynamic adjustment based on context
   - Time-of-day specific thresholds

3. **Confidence Calibration**
   - Calibrate probability outputs
   - Provide uncertainty estimates
   - Flag low-confidence predictions

### 7.5 Evaluation Improvements

1. **Additional Metrics**
   - ROC-AUC score (area under ROC curve)
   - PR-AUC (precision-recall curve)
   - Matthews Correlation Coefficient
   - Cohen's Kappa

2. **User-Centric Metrics**
   - User satisfaction scores
   - False alarm rate (annoying notifications)
   - Missed distraction rate (user feedback)
   - Intervention effectiveness

3. **A/B Testing**
   - Compare model versions in production
   - Measure impact on user productivity
   - Track long-term engagement

### 7.6 System Architecture Improvements

1. **Model Versioning**
   - Track model versions (MLflow, DVC)
   - A/B test different models
   - Rollback capability

2. **Monitoring & Logging**
   - Track prediction distribution
   - Monitor model drift
   - Alert on performance degradation

3. **Automated Retraining**
   - Schedule weekly/monthly retraining
   - Trigger retraining on performance drop
   - Continuous learning pipeline

### 7.7 Feature Additions

1. **Personalization**
   - User-specific models
   - Transfer learning from global model
   - Adaptive learning rates per user

2. **Explainability**
   - SHAP values for predictions
   - Show users why they're flagged as distracted
   - Actionable insights

3. **Proactive Interventions**
   - Predict distraction before it happens
   - Suggest optimal break times
   - Recommend focus techniques

### 7.8 Data Quality Improvements

1. **Handle Missing Data**
   - Imputation strategies
   - Missing data indicators
   - Robust to incomplete sessions

2. **Outlier Detection**
   - Identify and handle anomalous sessions
   - Robust scaling methods
   - Anomaly detection models

3. **Class Imbalance**
   - SMOTE (Synthetic Minority Over-sampling)
   - Class weights in loss function
   - Focal loss for hard examples

### 7.9 Production Readiness

1. **Model Optimization**
   - Model compression (pruning, quantization)
   - ONNX export for faster inference
   - GPU acceleration for batch predictions

2. **API Improvements**
   - Batch prediction endpoints
   - Async prediction processing
   - Caching for repeated queries

3. **Scalability**
   - Horizontal scaling with load balancers
   - Model serving with TensorFlow Serving
   - Distributed training for large datasets

### 7.10 Accuracy Improvement Strategies

**Current Expected Accuracy**: 85-92%

**Target Accuracy**: 95%+

**How to Achieve**:

1. **More Training Data** (Biggest Impact)
   - 10x more data → +3-5% accuracy
   - Diverse user demographics
   - Various study contexts

2. **Better Features** (High Impact)
   - Real behavioral data → +2-4% accuracy
   - Temporal patterns → +1-2% accuracy
   - User history → +1-2% accuracy

3. **Advanced Models** (Medium Impact)
   - Deep learning → +1-3% accuracy
   - Ensemble methods → +1-2% accuracy
   - Hyperparameter tuning → +0.5-1% accuracy

4. **Data Quality** (Medium Impact)
   - Clean labels → +1-2% accuracy
   - Handle outliers → +0.5-1% accuracy
   - Feature engineering → +1-2% accuracy

---

## 8. Execution Script

### Running the Complete ML Pipeline

To execute all ML training and evaluation steps, run:

```bash
cd backend
python train_model.py
```

### What This Script Does

1. ✅ Loads the student performance dataset
2. ✅ Creates productivity score and focus labels
3. ✅ Encodes categorical features
4. ✅ Splits data into train/test (80/20)
5. ✅ Scales features using StandardScaler
6. ✅ Trains 3 models (Logistic Regression, Random Forest, XGBoost)
7. ✅ Evaluates all models with accuracy, precision, recall, F1-score
8. ✅ Generates confusion matrices
9. ✅ Creates comparison charts
10. ✅ Analyzes feature importance
11. ✅ Saves best model and scaler
12. ✅ Outputs detailed classification report

### Output Files Generated

```
backend/models/
├── distraction_model.pkl          # Best trained model
├── scaler.pkl                      # Feature scaler
└── plots/
    ├── 01_score_distribution.png  # Data distribution
    ├── 02_confusion_matrices.png  # Confusion matrices
    ├── 03_model_comparison.png    # Model comparison
    └── 04_feature_importance.png  # Feature importance
```

### Console Output

The script provides detailed console output including:
- Dataset statistics
- Feature engineering details
- Training progress for each model
- Performance metrics comparison table
- Best model selection
- Feature importance rankings

---

## 9. Accuracy Visualization

### Accuracy Graph Generation

The training script automatically generates accuracy comparison graphs:

**File**: `models/plots/03_model_comparison.png`

**Contains**:
1. **Left Panel**: Bar chart comparing Accuracy, Precision, Recall, F1-Score for all models
2. **Right Panel**: Dedicated accuracy comparison bar chart

**How to View**:
```bash
# After training
start models/plots/03_model_comparison.png  # Windows
# open models/plots/03_model_comparison.png  # Mac
# xdg-open models/plots/03_model_comparison.png  # Linux
```

### Programmatic Accuracy Tracking

To track accuracy over time:

```python
import matplotlib.pyplot as plt
import pandas as pd

# Load training history
results = {
    'Logistic Regression': 0.87,
    'Random Forest': 0.91,
    'XGBoost': 0.93
}

# Create accuracy plot
plt.figure(figsize=(10, 6))
plt.bar(results.keys(), results.values(), color=['#3498db', '#2ecc71', '#e74c3c'])
plt.ylabel('Accuracy')
plt.title('Model Accuracy Comparison')
plt.ylim([0, 1])
plt.axhline(y=0.9, color='r', linestyle='--', label='90% Threshold')
plt.legend()
plt.grid(alpha=0.3, axis='y')
plt.savefig('accuracy_comparison.png', dpi=150, bbox_inches='tight')
plt.show()
```

---

## 10. Summary

### Current State
- ✅ 3 ML models trained and evaluated
- ✅ Comprehensive metrics (accuracy, precision, recall, F1)
- ✅ Confusion matrices for error analysis
- ✅ Feature importance analysis
- ✅ Automated training pipeline
- ✅ Model persistence (saved to disk)

### Key Strengths
- Multiple algorithm comparison
- Proper train/test split with stratification
- Feature scaling for better performance
- Detailed evaluation metrics
- Visualization of results

### Main Limitations
- Using proxy dataset (student performance) instead of real user behavior
- Limited feature set (15 features)
- No hyperparameter tuning
- No cross-validation
- Static model (no online learning)

### Next Steps for Production
1. Collect real user session data
2. Implement hyperparameter tuning
3. Add cross-validation
4. Deploy model with monitoring
5. Set up automated retraining pipeline
6. Add explainability features
7. Implement A/B testing framework

---

## 11. References

### Libraries Used
- **scikit-learn**: ML algorithms and preprocessing
- **XGBoost**: Gradient boosting implementation
- **pandas**: Data manipulation
- **numpy**: Numerical operations
- **matplotlib/seaborn**: Visualization
- **joblib**: Model serialization

### Further Reading
- [Scikit-learn Documentation](https://scikit-learn.org/)
- [XGBoost Documentation](https://xgboost.readthedocs.io/)
- [Random Forest Explained](https://www.stat.berkeley.edu/~breiman/RandomForests/)
- [Logistic Regression Theory](https://en.wikipedia.org/wiki/Logistic_regression)

---

**Document Version**: 1.0  
**Last Updated**: December 2025  
**Author**: AI Habit Coach Development Team
