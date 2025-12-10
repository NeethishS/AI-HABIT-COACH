"""
ML Model Training Script
Train distraction detection model using Student Performance dataset
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report
)
import joblib
import os
from datetime import datetime

# Set random seed for reproducibility
np.random.seed(42)

# Create output directories
os.makedirs('models', exist_ok=True)
os.makedirs('models/plots', exist_ok=True)

print("=" * 70)
print("🚀 DISTRACTION DETECTION MODEL TRAINING")
print("=" * 70)
print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")

# ============= STEP 1: LOAD DATASET =============
print("📂 STEP 1: Loading Dataset...")
print("-" * 70)

df = pd.read_csv('../database/dataset.csv')

print(f"✅ Dataset loaded successfully!")
print(f"   Shape: {df.shape[0]} rows × {df.shape[1]} columns\n")

print("📊 First 5 rows:")
print(df.head())
print("\n")

print("📈 Dataset Info:")
print(df.info())
print("\n")

print("📉 Statistical Summary:")
print(df.describe())
print("\n")

print("🔍 Missing Values:")
print(df.isnull().sum())
print("\n")

# ============= STEP 2: FEATURE ENGINEERING =============
print("=" * 70)
print("🔧 STEP 2: Feature Engineering...")
print("-" * 70)

# Create productivity score
df['productivity_score'] = (
    df['math score'] + df['reading score'] + df['writing score']
) / 3

print(f"✅ Created 'productivity_score' (average of 3 test scores)")
print(f"   Mean: {df['productivity_score'].mean():.2f}")
print(f"   Std: {df['productivity_score'].std():.2f}")
print(f"   Min: {df['productivity_score'].min():.2f}")
print(f"   Max: {df['productivity_score'].max():.2f}\n")

# Create focus label
df['focus_label'] = (df['productivity_score'] >= 70).astype(int)

print(f"✅ Created 'focus_label' (1 if score >= 70, else 0)")
print(f"   Focused (1): {(df['focus_label'] == 1).sum()} students ({(df['focus_label'] == 1).sum() / len(df) * 100:.1f}%)")
print(f"   Distracted (0): {(df['focus_label'] == 0).sum()} students ({(df['focus_label'] == 0).sum() / len(df) * 100:.1f}%)\n")

# Visualize score distribution
plt.figure(figsize=(12, 4))

plt.subplot(1, 2, 1)
plt.hist(df['productivity_score'], bins=30, edgecolor='black', alpha=0.7)
plt.axvline(70, color='red', linestyle='--', linewidth=2, label='Threshold (70)')
plt.xlabel('Productivity Score')
plt.ylabel('Frequency')
plt.title('Distribution of Productivity Scores')
plt.legend()
plt.grid(alpha=0.3)

plt.subplot(1, 2, 2)
df['focus_label'].value_counts().plot(kind='bar', color=['#ff6b6b', '#51cf66'])
plt.xlabel('Focus Label')
plt.ylabel('Count')
plt.title('Class Distribution')
plt.xticks([0, 1], ['Distracted (0)', 'Focused (1)'], rotation=0)
plt.grid(alpha=0.3)

plt.tight_layout()
plt.savefig('models/plots/01_score_distribution.png', dpi=150, bbox_inches='tight')
print("📊 Saved: models/plots/01_score_distribution.png\n")
plt.close()

# ============= STEP 3: ENCODE CATEGORICAL FEATURES =============
print("=" * 70)
print("🏷️  STEP 3: Encoding Categorical Features...")
print("-" * 70)

# Create a copy for encoding
df_encoded = df.copy()

# Binary encoding
le_gender = LabelEncoder()
df_encoded['gender_encoded'] = le_gender.fit_transform(df_encoded['gender'])
print(f"✅ Encoded 'gender': {dict(zip(le_gender.classes_, le_gender.transform(le_gender.classes_)))}")

le_lunch = LabelEncoder()
df_encoded['lunch_encoded'] = le_lunch.fit_transform(df_encoded['lunch'])
print(f"✅ Encoded 'lunch': {dict(zip(le_lunch.classes_, le_lunch.transform(le_lunch.classes_)))}")

le_test_prep = LabelEncoder()
df_encoded['test_prep_encoded'] = le_test_prep.fit_transform(df_encoded['test preparation course'])
print(f"✅ Encoded 'test preparation course': {dict(zip(le_test_prep.classes_, le_test_prep.transform(le_test_prep.classes_)))}")

# Ordinal encoding for parental education
education_mapping = {
    'some high school': 1,
    'high school': 2,
    'some college': 3,
    "associate's degree": 4,
    "bachelor's degree": 5,
    "master's degree": 6
}
df_encoded['parental_education_encoded'] = df_encoded['parental level of education'].map(education_mapping)
print(f"✅ Encoded 'parental level of education': Ordinal (1-6)")

# One-hot encoding for race/ethnicity
race_dummies = pd.get_dummies(df_encoded['race/ethnicity'], prefix='race')
df_encoded = pd.concat([df_encoded, race_dummies], axis=1)
print(f"✅ One-hot encoded 'race/ethnicity': {len(race_dummies.columns)} categories\n")

# ============= STEP 4: PREPARE FEATURES =============
print("=" * 70)
print("📋 STEP 4: Preparing Features...")
print("-" * 70)

# Select feature columns
feature_cols = [
    'gender_encoded', 'lunch_encoded', 'test_prep_encoded',
    'parental_education_encoded', 'math score', 'reading score', 'writing score'
] + list(race_dummies.columns)

X = df_encoded[feature_cols]
y = df_encoded['focus_label']

print(f"✅ Selected {len(feature_cols)} features:")
for i, col in enumerate(feature_cols, 1):
    print(f"   {i}. {col}")
print()

# ============= STEP 5: TRAIN/TEST SPLIT =============
print("=" * 70)
print("✂️  STEP 5: Train/Test Split...")
print("-" * 70)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"✅ Split completed:")
print(f"   Training set: {X_train.shape[0]} samples ({X_train.shape[0]/len(X)*100:.1f}%)")
print(f"   Test set: {X_test.shape[0]} samples ({X_test.shape[0]/len(X)*100:.1f}%)")
print(f"   Features: {X_train.shape[1]}\n")

# ============= STEP 6: FEATURE SCALING =============
print("=" * 70)
print("⚖️  STEP 6: Feature Scaling...")
print("-" * 70)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

print(f"✅ StandardScaler fitted and applied")
print(f"   Mean: {scaler.mean_[:3]}...")
print(f"   Std: {scaler.scale_[:3]}...\n")

# Save scaler
joblib.dump(scaler, 'models/scaler.pkl')
print(f"💾 Saved: models/scaler.pkl\n")

# ============= STEP 7: TRAIN MODELS =============
print("=" * 70)
print("🤖 STEP 7: Training Models...")
print("-" * 70)

models = {
    'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
    'Random Forest': RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42),
    'XGBoost': XGBClassifier(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42, eval_metric='logloss')
}

results = {}

for name, model in models.items():
    print(f"\n🔄 Training {name}...")
    start_time = datetime.now()
    
    model.fit(X_train_scaled, y_train)
    
    train_time = (datetime.now() - start_time).total_seconds()
    
    # Predictions
    y_pred = model.predict(X_test_scaled)
    
    # Metrics
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred)
    recall = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    
    results[name] = {
        'model': model,
        'accuracy': accuracy,
        'precision': precision,
        'recall': recall,
        'f1_score': f1,
        'train_time': train_time,
        'y_pred': y_pred
    }
    
    print(f"   ✅ Completed in {train_time:.2f}s")
    print(f"   📊 Accuracy: {accuracy:.4f}")
    print(f"   📊 Precision: {precision:.4f}")
    print(f"   📊 Recall: {recall:.4f}")
    print(f"   📊 F1-Score: {f1:.4f}")

print("\n")

# ============= STEP 8: EVALUATE & COMPARE =============
print("=" * 70)
print("📊 STEP 8: Model Evaluation & Comparison...")
print("-" * 70)

# Create comparison table
comparison_df = pd.DataFrame({
    'Model': list(results.keys()),
    'Accuracy': [results[m]['accuracy'] for m in results.keys()],
    'Precision': [results[m]['precision'] for m in results.keys()],
    'Recall': [results[m]['recall'] for m in results.keys()],
    'F1-Score': [results[m]['f1_score'] for m in results.keys()],
    'Train Time (s)': [results[m]['train_time'] for m in results.keys()]
})

print("\n📋 MODEL COMPARISON TABLE:")
print("=" * 70)
print(comparison_df.to_string(index=False))
print("=" * 70)
print()

# Find best model
best_model_name = comparison_df.loc[comparison_df['Accuracy'].idxmax(), 'Model']
best_model = results[best_model_name]['model']

print(f"🏆 BEST MODEL: {best_model_name}")
print(f"   Accuracy: {results[best_model_name]['accuracy']:.4f}")
print(f"   F1-Score: {results[best_model_name]['f1_score']:.4f}\n")

# ============= STEP 9: CONFUSION MATRICES =============
print("=" * 70)
print("📈 STEP 9: Generating Confusion Matrices...")
print("-" * 70)

fig, axes = plt.subplots(1, 3, figsize=(15, 4))

for idx, (name, result) in enumerate(results.items()):
    cm = confusion_matrix(y_test, result['y_pred'])
    
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', ax=axes[idx],
                xticklabels=['Distracted', 'Focused'],
                yticklabels=['Distracted', 'Focused'])
    axes[idx].set_title(f'{name}\nAccuracy: {result["accuracy"]:.3f}')
    axes[idx].set_ylabel('True Label')
    axes[idx].set_xlabel('Predicted Label')

plt.tight_layout()
plt.savefig('models/plots/02_confusion_matrices.png', dpi=150, bbox_inches='tight')
print("📊 Saved: models/plots/02_confusion_matrices.png\n")
plt.close()

# ============= STEP 10: MODEL COMPARISON CHART =============
print("=" * 70)
print("📊 STEP 10: Creating Comparison Charts...")
print("-" * 70)

fig, axes = plt.subplots(1, 2, figsize=(14, 5))

# Metrics comparison
metrics_df = comparison_df[['Model', 'Accuracy', 'Precision', 'Recall', 'F1-Score']].set_index('Model')
metrics_df.plot(kind='bar', ax=axes[0], width=0.8)
axes[0].set_title('Model Performance Comparison')
axes[0].set_ylabel('Score')
axes[0].set_xlabel('Model')
axes[0].legend(loc='lower right')
axes[0].set_ylim([0, 1])
axes[0].grid(alpha=0.3, axis='y')
axes[0].set_xticklabels(axes[0].get_xticklabels(), rotation=45, ha='right')

# Accuracy comparison
comparison_df.plot(x='Model', y='Accuracy', kind='bar', ax=axes[1], legend=False, color='#4CAF50')
axes[1].set_title('Accuracy Comparison')
axes[1].set_ylabel('Accuracy')
axes[1].set_xlabel('Model')
axes[1].set_ylim([0, 1])
axes[1].grid(alpha=0.3, axis='y')
axes[1].set_xticklabels(axes[1].get_xticklabels(), rotation=45, ha='right')

plt.tight_layout()
plt.savefig('models/plots/03_model_comparison.png', dpi=150, bbox_inches='tight')
print("📊 Saved: models/plots/03_model_comparison.png\n")
plt.close()

# ============= STEP 11: FEATURE IMPORTANCE =============
if best_model_name in ['Random Forest', 'XGBoost']:
    print("=" * 70)
    print("🎯 STEP 11: Feature Importance Analysis...")
    print("-" * 70)
    
    importances = best_model.feature_importances_
    feature_importance_df = pd.DataFrame({
        'Feature': feature_cols,
        'Importance': importances
    }).sort_values('Importance', ascending=False)
    
    print("\n📊 Top 10 Most Important Features:")
    print(feature_importance_df.head(10).to_string(index=False))
    print()
    
    # Plot feature importance
    plt.figure(figsize=(10, 6))
    top_features = feature_importance_df.head(15)
    plt.barh(range(len(top_features)), top_features['Importance'])
    plt.yticks(range(len(top_features)), top_features['Feature'])
    plt.xlabel('Importance')
    plt.title(f'Top 15 Feature Importances - {best_model_name}')
    plt.gca().invert_yaxis()
    plt.grid(alpha=0.3, axis='x')
    plt.tight_layout()
    plt.savefig('models/plots/04_feature_importance.png', dpi=150, bbox_inches='tight')
    print("📊 Saved: models/plots/04_feature_importance.png\n")
    plt.close()

# ============= STEP 12: SAVE BEST MODEL =============
print("=" * 70)
print("💾 STEP 12: Saving Best Model...")
print("-" * 70)

joblib.dump(best_model, 'models/distraction_model.pkl')
print(f"✅ Saved best model: models/distraction_model.pkl")
print(f"   Model: {best_model_name}")
print(f"   Accuracy: {results[best_model_name]['accuracy']:.4f}")
print(f"   F1-Score: {results[best_model_name]['f1_score']:.4f}\n")

# ============= STEP 13: CLASSIFICATION REPORT =============
print("=" * 70)
print("📋 STEP 13: Detailed Classification Report...")
print("-" * 70)

print(f"\n🏆 {best_model_name} - Classification Report:\n")
print(classification_report(y_test, results[best_model_name]['y_pred'],
                          target_names=['Distracted (0)', 'Focused (1)']))

# ============= SUMMARY =============
print("\n" + "=" * 70)
print("✅ TRAINING COMPLETED SUCCESSFULLY!")
print("=" * 70)
print(f"\n📁 Output Files:")
print(f"   ✅ models/distraction_model.pkl")
print(f"   ✅ models/scaler.pkl")
print(f"   ✅ models/plots/01_score_distribution.png")
print(f"   ✅ models/plots/02_confusion_matrices.png")
print(f"   ✅ models/plots/03_model_comparison.png")
if best_model_name in ['Random Forest', 'XGBoost']:
    print(f"   ✅ models/plots/04_feature_importance.png")

print(f"\n🏆 Best Model: {best_model_name}")
print(f"   📊 Accuracy: {results[best_model_name]['accuracy']:.4f}")
print(f"   📊 Precision: {results[best_model_name]['precision']:.4f}")
print(f"   📊 Recall: {results[best_model_name]['recall']:.4f}")
print(f"   📊 F1-Score: {results[best_model_name]['f1_score']:.4f}")

print(f"\n⏰ Completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
print("=" * 70)
