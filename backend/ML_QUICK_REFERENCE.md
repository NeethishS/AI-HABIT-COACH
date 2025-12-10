# AI HABIT COACH - ML QUICK REFERENCE

## 🚀 Quick Start

### Run the Complete ML Pipeline
```bash
cd backend
run_ml_pipeline.bat
```

This single command will:
- ✅ Train 3 ML models
- ✅ Display all metrics (accuracy, precision, recall, F1-score)
- ✅ Generate confusion matrices
- ✅ Create accuracy graphs
- ✅ Save the best model

---

## 📊 Key Metrics Explained (Simple Terms)

### 1. Accuracy
**What it means**: How often is the model correct overall?

**Example**: If accuracy = 90%, the model correctly predicts distraction/focus 90 out of 100 times.

**Good Score**: Above 85%

---

### 2. Precision
**What it means**: When the model says "distracted", how often is it right?

**Example**: If precision = 88%, then 88 out of 100 "distracted" predictions are actually correct.

**Why it matters**: Prevents false alarms (annoying the user unnecessarily)

**Good Score**: Above 80%

---

### 3. Recall
**What it means**: Of all actual distractions, how many did we catch?

**Example**: If recall = 85%, we catch 85 out of 100 actual distraction cases.

**Why it matters**: Ensures we don't miss important distractions

**Good Score**: Above 80%

---

### 4. F1-Score
**What it means**: Balance between precision and recall (single number)

**Example**: F1 = 86% means good balance between catching distractions and avoiding false alarms

**Why it matters**: Best overall performance indicator

**Good Score**: Above 80%

---

### 5. Confusion Matrix
**What it means**: Shows where the model makes mistakes

```
                    Predicted
                Distracted  Focused
Actual Distracted    85        15      ← Caught 85, missed 15
       Focused       10        90      ← Correct 90, false alarm 10
```

**How to read**:
- **Top-left (85)**: Correctly caught distracted students ✅
- **Bottom-right (90)**: Correctly identified focused students ✅
- **Top-right (15)**: Missed distractions (false negative) ❌
- **Bottom-left (10)**: False alarms (false positive) ❌

**Good Matrix**: High numbers on diagonal (top-left and bottom-right)

---

## 🤖 Algorithms Used

### 1. Logistic Regression
- **Type**: Simple, fast baseline model
- **Speed**: ⚡⚡⚡ Very fast
- **Accuracy**: ⭐⭐⭐ Good (85-88%)
- **Best for**: Quick predictions, understanding feature relationships

### 2. Random Forest
- **Type**: Ensemble of decision trees
- **Speed**: ⚡⚡ Moderate
- **Accuracy**: ⭐⭐⭐⭐ Very good (88-92%)
- **Best for**: Handling complex patterns, feature importance

### 3. XGBoost (Usually the Winner 🏆)
- **Type**: Advanced gradient boosting
- **Speed**: ⚡⚡ Fast
- **Accuracy**: ⭐⭐⭐⭐⭐ Excellent (90-94%)
- **Best for**: Maximum accuracy, production deployment

---

## 📈 Train/Test Split

**Training Set**: 80% of data (800 students)
- Used to teach the model patterns

**Test Set**: 20% of data (200 students)
- Used to evaluate how well it learned (unseen data)

**Why split?**: Prevents overfitting (memorizing instead of learning)

---

## 🎯 Hyperparameters (Model Settings)

### Logistic Regression
- `max_iter=1000`: Maximum training iterations
- `random_state=42`: For reproducible results

### Random Forest
- `n_estimators=100`: Build 100 decision trees
- `max_depth=10`: Each tree can be 10 levels deep
- `random_state=42`: For reproducible results

### XGBoost
- `n_estimators=100`: Build 100 boosting rounds
- `max_depth=5`: Each tree can be 5 levels deep
- `learning_rate=0.1`: How fast the model learns
- `random_state=42`: For reproducible results

---

## 📁 Output Files

After running `run_ml_pipeline.bat`, you'll get:

### Models
- `models/distraction_model.pkl` - Best trained model (ready for production)
- `models/scaler.pkl` - Feature normalizer

### Visualizations
- `models/plots/01_score_distribution.png` - Data distribution
- `models/plots/02_confusion_matrices.png` - Error analysis
- `models/plots/03_model_comparison.png` - **Accuracy graphs** 📊
- `models/plots/04_feature_importance.png` - Most important features

---

## 🔧 How to Improve Accuracy

### Current: 85-92% → Target: 95%+

**Priority 1: More Real Data** (Biggest Impact: +5-8%)
- Collect actual user session data
- Track mouse movements, keyboard activity, window switches
- Record 10,000+ real sessions

**Priority 2: Better Features** (Impact: +3-5%)
- Add time-of-day patterns
- Include session history
- Track break patterns
- Monitor app usage

**Priority 3: Hyperparameter Tuning** (Impact: +1-2%)
- Use GridSearchCV to find optimal settings
- Test different combinations
- Cross-validation for robust evaluation

**Priority 4: Advanced Models** (Impact: +1-3%)
- Try deep learning (LSTM for sequences)
- Ensemble multiple models
- Use attention mechanisms

**Priority 5: Data Quality** (Impact: +1-2%)
- Clean noisy data
- Handle outliers
- Balance classes (SMOTE)

---

## 🎓 Why These Algorithms?

### Logistic Regression
✅ Fast baseline  
✅ Easy to interpret  
✅ Works well for linear patterns  
❌ Can't capture complex relationships  

### Random Forest
✅ Handles non-linear patterns  
✅ Robust to outliers  
✅ Provides feature importance  
✅ Reduces overfitting  
❌ Slower than logistic regression  

### XGBoost
✅ State-of-the-art accuracy  
✅ Handles imbalanced data  
✅ Fast training with optimization  
✅ Built-in regularization  
✅ Best for production  
❌ More complex to tune  

---

## 📖 Full Documentation

For complete details, see: **ML_DOCUMENTATION.md**

Covers:
- Detailed algorithm explanations
- Feature engineering process
- Complete hyperparameter guide
- Advanced improvement strategies
- Production deployment tips

---

## ❓ Common Questions

**Q: Which model should I use?**  
A: XGBoost (usually highest accuracy) or Random Forest (good balance)

**Q: What's a good accuracy score?**  
A: 85%+ is good, 90%+ is excellent, 95%+ is outstanding

**Q: Why are there 3 models?**  
A: To compare and choose the best one for our specific data

**Q: What if accuracy is low?**  
A: Collect more data, add better features, tune hyperparameters

**Q: How do I use the trained model?**  
A: It's automatically loaded by `ml_service.py` for predictions

**Q: How often should I retrain?**  
A: Weekly with new user data, or when accuracy drops

---

**Last Updated**: December 2025  
**For Support**: See ML_DOCUMENTATION.md
