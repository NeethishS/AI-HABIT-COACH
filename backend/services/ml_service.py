"""
Machine Learning Service
Handles ML model predictions for distraction detection and focus scoring
"""

import os
import pickle
import numpy as np
from typing import Dict, List, Optional, Tuple
from datetime import datetime

# ML imports
import joblib
from sklearn.preprocessing import StandardScaler


class MLService:
    """Service for ML-based predictions"""
    
    def __init__(self):
        """Initialize ML models"""
        self.models_dir = os.path.join(os.path.dirname(__file__), "..", "models")
        self.distraction_model = None
        self.scaler = None
        
        # Load models if they exist
        self._load_models()
    
    def _load_models(self):
        """Load pre-trained ML models"""
        try:
            distraction_model_path = os.path.join(self.models_dir, "distraction_model.pkl")
            scaler_path = os.path.join(self.models_dir, "scaler.pkl")
            
            # Load models when they exist
            if os.path.exists(distraction_model_path):
                self.distraction_model = joblib.load(distraction_model_path)
                print(f"✅ Loaded distraction model from {distraction_model_path}")
            
            if os.path.exists(scaler_path):
                self.scaler = joblib.load(scaler_path)
                print(f"✅ Loaded scaler from {scaler_path}")
            
            if self.distraction_model and self.scaler:
                print("✅ ML models loaded successfully")
            else:
                print("⚠️  Using fallback predictions (models not found)")
        except Exception as e:
            print(f"❌ Error loading models: {e}")
            self.distraction_model = None
            self.scaler = None
    
    def predict_distraction(self, session_data: Dict) -> Tuple[str, float]:
        """
        Predict if user is distracted based on activity metrics
        
        Args:
            session_data: Dictionary with activity metrics
                - mouse_movements: int
                - keyboard_activity: int
                - window_switches: int
                - time_elapsed_minutes: int
                
        Returns:
            Tuple of (prediction, confidence)
            prediction: "focused" or "distracted"
            confidence: float between 0 and 1
        """
        if self.distraction_model and self.scaler:
            # Use actual ML model
            try:
                features = self._extract_features(session_data)
                scaled_features = self.scaler.transform([features])
                prediction = self.distraction_model.predict(scaled_features)[0]
                confidence = self.distraction_model.predict_proba(scaled_features)[0].max()
                return ("distracted" if prediction == 1 else "focused", confidence)
            except Exception as e:
                print(f"Error in ML prediction: {e}, using fallback")
                # Fall through to fallback
        
        # Fallback heuristic-based prediction
        mouse_movements = session_data.get("mouse_movements", 0)
        keyboard_activity = session_data.get("keyboard_activity", 0)
        window_switches = session_data.get("window_switches", 0)
        
        # Calculate activity score
        activity_score = (
            mouse_movements * 0.3 + 
            window_switches * 0.5 + 
            keyboard_activity * 0.2
        )
        
        # Normalize to 0-100
        normalized_score = min(activity_score / 100, 1.0)
        
        # High activity = likely distracted
        is_distracted = activity_score > 50
        confidence = min(0.6 + (normalized_score * 0.3), 0.95)
        
        return ("distracted" if is_distracted else "focused", confidence)
    
    def calculate_focus_score(self, session_data: Dict) -> float:
        """
        Calculate focus score for a session
        
        Args:
            session_data: Session completion data
                - session_duration: int (minutes)
                - distractions: int
                - completed: bool
                - time_of_day: str
                
        Returns:
            Focus score (0-100)
        """
        base_score = 100
        
        # Deduct points for distractions
        distractions = session_data.get("distractions", 0)
        distraction_penalty = min(distractions * 5, 40)
        
        # Bonus for completion
        completed = session_data.get("completed", False)
        completion_bonus = 10 if completed else -20
        
        # Time of day factor
        time_of_day = session_data.get("time_of_day", "12:00")
        try:
            hour = int(time_of_day.split(":")[0])
            # Morning (8-11) and evening (20-22) are typically better
            if 8 <= hour <= 11:
                time_bonus = 5
            elif 20 <= hour <= 22:
                time_bonus = 3
            elif 14 <= hour <= 17:
                time_bonus = -5  # Post-lunch dip
            else:
                time_bonus = 0
        except:
            time_bonus = 0
        
        # Session duration factor
        duration = session_data.get("session_duration", 25)
        if duration >= 45:
            duration_bonus = 5
        elif duration < 15:
            duration_bonus = -5
        else:
            duration_bonus = 0
        
        # Calculate final score
        final_score = base_score - distraction_penalty + completion_bonus + time_bonus + duration_bonus
        
        # Clamp between 0 and 100
        return max(0, min(100, final_score))
    
    def predict_optimal_times(self, user_history: List[Dict]) -> List[Dict]:
        """
        Predict optimal study times based on historical performance
        
        Args:
            user_history: List of past sessions with timestamps and scores
            
        Returns:
            List of recommended time slots
        """
        if not user_history:
            # Default recommendations
            return [
                {"time": "09:00-11:00", "confidence": 0.7, "reason": "Morning hours typically optimal"},
                {"time": "20:00-22:00", "confidence": 0.6, "reason": "Evening study session"}
            ]
        
        # TODO: Implement ML-based time prediction
        # Group sessions by hour
        # Calculate average focus score for each hour
        # Identify top performing time slots
        
        # Mock recommendations
        return [
            {"time": "09:00-11:00", "confidence": 0.92, "reason": "Highest historical focus scores"},
            {"time": "14:00-16:00", "confidence": 0.78, "reason": "Good post-lunch performance"},
            {"time": "20:00-22:00", "confidence": 0.65, "reason": "Consistent evening sessions"}
        ]
    
    def _extract_features(self, session_data: Dict) -> List[float]:
        """
        Extract features for ML model
        
        Args:
            session_data: Raw session data
            
        Returns:
            Feature vector
        """
        features = [
            session_data.get("mouse_movements", 0),
            session_data.get("keyboard_activity", 0),
            session_data.get("window_switches", 0),
            session_data.get("time_elapsed_minutes", 0),
        ]
        
        # Add time of day as hour (0-23)
        time_str = session_data.get("time_of_day", "12:00")
        try:
            hour = int(time_str.split(":")[0])
            features.append(hour)
        except:
            features.append(12)
        
        return features
    
    def train_distraction_model(self, training_data: List[Dict], labels: List[int]):
        """
        Train the distraction detection model
        
        Args:
            training_data: List of session data dictionaries
            labels: List of labels (0 = focused, 1 = distracted)
        """
        # TODO: Implement model training
        # from sklearn.ensemble import RandomForestClassifier
        # from sklearn.model_selection import train_test_split
        
        # X = [self._extract_features(data) for data in training_data]
        # y = labels
        
        # X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
        
        # self.scaler = StandardScaler()
        # X_train_scaled = self.scaler.fit_transform(X_train)
        
        # self.distraction_model = RandomForestClassifier(n_estimators=100)
        # self.distraction_model.fit(X_train_scaled, y_train)
        
        # Save models
        # self._save_models()
        
        pass
    
    def _save_models(self):
        """Save trained models to disk"""
        # TODO: Implement model saving
        # if self.distraction_model:
        #     joblib.dump(
        #         self.distraction_model,
        #         os.path.join(self.models_dir, "distraction_model.pkl")
        #     )
        
        # if self.scaler:
        #     joblib.dump(
        #         self.scaler,
        #         os.path.join(self.models_dir, "scaler.pkl")
        #     )
        pass
