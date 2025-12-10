@echo off
echo ================================================================
echo AI HABIT COACH - ML PIPELINE EXECUTION
echo ================================================================
echo.
echo This script will:
echo 1. Train all ML models (Logistic Regression, Random Forest, XGBoost)
echo 2. Display accuracy, precision, recall, F1-score for each model
echo 3. Generate confusion matrices
echo 4. Create accuracy comparison graphs
echo 5. Save the best model
echo.
echo ================================================================
echo.

echo [1/3] Activating virtual environment...
if exist .venv\Scripts\activate.bat (
    call .venv\Scripts\activate.bat
    echo ✓ Virtual environment activated
) else (
    echo ⚠ Virtual environment not found, using system Python
)
echo.

echo [2/3] Running ML training pipeline...
echo ================================================================
python train_model.py
echo.

echo [3/3] Opening generated visualizations...
echo ================================================================
if exist models\plots\03_model_comparison.png (
    start models\plots\03_model_comparison.png
    echo ✓ Opened accuracy comparison graph
) else (
    echo ⚠ Accuracy graph not found
)

if exist models\plots\02_confusion_matrices.png (
    start models\plots\02_confusion_matrices.png
    echo ✓ Opened confusion matrices
) else (
    echo ⚠ Confusion matrices not found
)

if exist models\plots\01_score_distribution.png (
    start models\plots\01_score_distribution.png
    echo ✓ Opened score distribution
) else (
    echo ⚠ Score distribution not found
)

if exist models\plots\04_feature_importance.png (
    start models\plots\04_feature_importance.png
    echo ✓ Opened feature importance
) else (
    echo ℹ Feature importance not generated (only for tree-based models)
)

echo.
echo ================================================================
echo ML PIPELINE COMPLETED!
echo ================================================================
echo.
echo 📁 Generated Files:
echo    - models/distraction_model.pkl (Best trained model)
echo    - models/scaler.pkl (Feature scaler)
echo    - models/plots/*.png (Visualizations)
echo.
echo 📖 For detailed documentation, see: ML_DOCUMENTATION.md
echo.
pause
