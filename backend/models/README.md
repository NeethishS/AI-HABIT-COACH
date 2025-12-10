# ML Models Directory

This directory contains trained machine learning models for the AI Habit Coach.

## Models

### 1. distraction_model.pkl
- **Purpose**: Predicts whether a user is distracted during a study session
- **Input Features**:
  - Mouse movements count
  - Keyboard activity count
  - Window switches count
  - Time elapsed in session (minutes)
  - Time of day (hour)
- **Output**: Binary classification (0 = focused, 1 = distracted)
- **Algorithm**: Random Forest Classifier (to be trained)

### 2. scaler.pkl
- **Purpose**: StandardScaler for normalizing input features
- **Used by**: distraction_model.pkl

## Training the Models

To train the distraction detection model:

```python
from services.ml_service import MLService

ml_service = MLService()

# Prepare training data
training_data = [
    {
        "mouse_movements": 50,
        "keyboard_activity": 30,
        "window_switches": 5,
        "time_elapsed_minutes": 15,
        "time_of_day": "10:00"
    },
    # ... more training examples
]

# Labels: 0 = focused, 1 = distracted
labels = [0, 1, 0, 1, ...]

# Train the model
ml_service.train_distraction_model(training_data, labels)
```

## Model Performance Metrics

Once trained, the models should achieve:
- **Accuracy**: > 85%
- **Precision**: > 80%
- **Recall**: > 80%
- **F1 Score**: > 80%

## Future Models

Planned models for future releases:
- **focus_score_predictor.pkl**: Predicts expected focus score before session starts
- **optimal_time_predictor.pkl**: Predicts best study times for individual users
- **break_recommender.pkl**: Recommends optimal break duration and timing
- **difficulty_adapter.pkl**: Adjusts quiz difficulty based on performance

## Notes

- Models are currently placeholders and will use heuristic-based predictions
- Actual model training requires collecting user session data
- Models should be retrained periodically with new data
- Consider privacy implications when collecting training data
