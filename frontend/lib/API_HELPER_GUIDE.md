# API Helper - Usage Guide

## 📚 Overview

The `apiHelper.js` provides a clean interface to interact with the FocusForge FastAPI backend.

**Base URL:** `http://localhost:8000`

---

## 🚀 Quick Start

### Import the API Helper

**ES6 Module:**
```javascript
import api from '@/lib/apiHelper';
```

**CommonJS:**
```javascript
const api = require('./lib/apiHelper');
```

**Browser (Global):**
```html
<script src="/lib/apiHelper.js"></script>
<script>
  const api = window.FocusForgeAPI;
</script>
```

---

## 📡 API Methods

### 1. Distraction Prediction

#### `postDistractionPrediction(data)`

Predict if user is distracted based on activity metrics.

**Parameters:**
```javascript
{
  session_id: string,           // Session ID
  time_elapsed_minutes: number, // Time elapsed
  mouse_movements: number,      // Mouse movement count
  keyboard_activity: number,    // Keyboard activity count
  window_switches: number,      // Window switch count
  time_of_day: string          // Time (HH:MM format)
}
```

**Example:**
```javascript
const prediction = await api.postDistractionPrediction({
  session_id: 'session_123',
  time_elapsed_minutes: 15,
  mouse_movements: 50,
  keyboard_activity: 30,
  window_switches: 5,
  time_of_day: '10:00'
});

console.log(prediction);
// {
//   prediction: "focused",
//   confidence: 0.95,
//   recommendations: ["Great focus! Keep it up", ...]
// }
```

---

### 2. User Dashboard

#### `getUserDashboard(userId)`

Get comprehensive dashboard data for a user.

**Example:**
```javascript
const dashboard = await api.getUserDashboard('user_123');

console.log(dashboard);
// {
//   user_id: "user_123",
//   total_sessions: 45,
//   total_focus_time: 1125,
//   average_focus_score: 85.5,
//   current_streak: 7,
//   recent_sessions: [...],
//   achievements: [...]
// }
```

---

### 3. Session Management

#### `startSession(data)`

Start a new focus session.

**Parameters:**
```javascript
{
  user_id: string,              // User ID
  duration_minutes: number,     // Session duration
  session_type?: string         // Optional: 'pomodoro', 'deep-work', etc.
}
```

**Example:**
```javascript
const session = await api.startSession({
  user_id: 'user_123',
  duration_minutes: 25,
  session_type: 'pomodoro'
});

console.log(session);
// {
//   session_id: "session_abc123",
//   user_id: "user_123",
//   started_at: "2025-11-28T10:00:00",
//   duration_minutes: 25,
//   status: "active"
// }
```

#### `endSession(sessionId, data)`

End a focus session.

**Parameters:**
```javascript
sessionId: string,              // Session ID
data: {
  completed: boolean,           // Whether session was completed
  focus_score?: number          // Optional: Focus score
}
```

**Example:**
```javascript
const result = await api.endSession('session_abc123', {
  completed: true,
  focus_score: 92.5
});

console.log(result);
// {
//   session_id: "session_abc123",
//   completed: true,
//   focus_score: 92.5,
//   ended_at: "2025-11-28T10:25:00",
//   total_time: 25
// }
```

#### `pauseSession(sessionId)`

Pause an active session.

**Example:**
```javascript
await api.pauseSession('session_abc123');
```

#### `resumeSession(sessionId)`

Resume a paused session.

**Example:**
```javascript
await api.resumeSession('session_abc123');
```

---

### 4. Quiz System

#### `getQuizQuestions(payload)`

Generate quiz questions for break time.

**Parameters:**
```javascript
{
  difficulty?: string,          // 'easy', 'medium', 'hard' (default: 'medium')
  topic?: string,               // Optional topic
  count?: number                // Number of questions (default: 3)
}
```

**Example:**
```javascript
const quiz = await api.getQuizQuestions({
  difficulty: 'medium',
  topic: 'general',
  count: 5
});

console.log(quiz);
// {
//   questions: [
//     {
//       id: 1,
//       question: "What is the capital of France?",
//       options: ["London", "Paris", "Berlin", "Madrid"],
//       correct_answer: 1
//     },
//     ...
//   ]
// }
```

#### `submitQuiz(payload)`

Submit quiz answers and get results.

**Parameters:**
```javascript
{
  user_id: string,              // User ID
  session_id: string,           // Session ID
  questions: Array,             // Questions array
  answers: Array                // User's answers
}
```

**Example:**
```javascript
const result = await api.submitQuiz({
  user_id: 'user_123',
  session_id: 'session_abc123',
  questions: quiz.questions,
  answers: [1, 2, 0, 3, 1]
});

console.log(result);
// {
//   score: 80,
//   correct: 4,
//   total: 5,
//   passed: true,
//   feedback: "Great job!"
// }
```

---

### 5. User Statistics

#### `getUserStats(userId, days)`

Get user statistics for specified period.

**Example:**
```javascript
const stats = await api.getUserStats('user_123', 7);

console.log(stats);
// {
//   period: "7 days",
//   total_sessions: 14,
//   total_minutes: 350,
//   average_focus_score: 87.3,
//   daily_breakdown: [...]
// }
```

#### `getUserStreaks(userId)`

Get user's streak information.

**Example:**
```javascript
const streaks = await api.getUserStreaks('user_123');

console.log(streaks);
// {
//   current_streak: 7,
//   longest_streak: 14,
//   last_session_date: "2025-11-28"
// }
```

---

## 🎯 Complete Usage Example

### React Component Example

```javascript
import { useState, useEffect } from 'react';
import api from '@/lib/apiHelper';

function FocusSession({ userId }) {
  const [session, setSession] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Start session
  const handleStartSession = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const newSession = await api.startSession({
        user_id: userId,
        duration_minutes: 25,
        session_type: 'pomodoro'
      });
      
      setSession(newSession);
      console.log('Session started:', newSession);
    } catch (err) {
      setError(err.message);
      console.error('Failed to start session:', err);
    } finally {
      setLoading(false);
    }
  };

  // Check distraction
  const checkDistraction = async () => {
    if (!session) return;
    
    try {
      const result = await api.postDistractionPrediction({
        session_id: session.session_id,
        time_elapsed_minutes: 10,
        mouse_movements: 45,
        keyboard_activity: 25,
        window_switches: 3,
        time_of_day: new Date().toTimeString().slice(0, 5)
      });
      
      setPrediction(result);
      console.log('Prediction:', result);
    } catch (err) {
      console.error('Prediction failed:', err);
    }
  };

  // End session
  const handleEndSession = async () => {
    if (!session) return;
    
    try {
      const result = await api.endSession(session.session_id, {
        completed: true,
        focus_score: 88.5
      });
      
      console.log('Session ended:', result);
      setSession(null);
      setPrediction(null);
    } catch (err) {
      console.error('Failed to end session:', err);
    }
  };

  return (
    <div>
      <h2>Focus Session</h2>
      
      {error && <div className="error">{error}</div>}
      
      {!session ? (
        <button onClick={handleStartSession} disabled={loading}>
          {loading ? 'Starting...' : 'Start Session'}
        </button>
      ) : (
        <>
          <p>Session ID: {session.session_id}</p>
          <p>Duration: {session.duration_minutes} minutes</p>
          
          <button onClick={checkDistraction}>Check Focus</button>
          <button onClick={handleEndSession}>End Session</button>
          
          {prediction && (
            <div className="prediction">
              <h3>Status: {prediction.prediction}</h3>
              <p>Confidence: {(prediction.confidence * 100).toFixed(1)}%</p>
              <ul>
                {prediction.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default FocusSession;
```

---

### Vue Component Example

```vue
<template>
  <div class="focus-session">
    <h2>Focus Session</h2>
    
    <div v-if="error" class="error">{{ error }}</div>
    
    <button v-if="!session" @click="startSession" :disabled="loading">
      {{ loading ? 'Starting...' : 'Start Session' }}
    </button>
    
    <div v-else>
      <p>Session ID: {{ session.session_id }}</p>
      <p>Duration: {{ session.duration_minutes }} minutes</p>
      
      <button @click="checkDistraction">Check Focus</button>
      <button @click="endSession">End Session</button>
      
      <div v-if="prediction" class="prediction">
        <h3>Status: {{ prediction.prediction }}</h3>
        <p>Confidence: {{ (prediction.confidence * 100).toFixed(1) }}%</p>
        <ul>
          <li v-for="(rec, i) in prediction.recommendations" :key="i">
            {{ rec }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/lib/apiHelper';

export default {
  name: 'FocusSession',
  props: ['userId'],
  data() {
    return {
      session: null,
      prediction: null,
      loading: false,
      error: null
    };
  },
  methods: {
    async startSession() {
      this.loading = true;
      this.error = null;
      
      try {
        this.session = await api.startSession({
          user_id: this.userId,
          duration_minutes: 25,
          session_type: 'pomodoro'
        });
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
    
    async checkDistraction() {
      if (!this.session) return;
      
      try {
        this.prediction = await api.postDistractionPrediction({
          session_id: this.session.session_id,
          time_elapsed_minutes: 10,
          mouse_movements: 45,
          keyboard_activity: 25,
          window_switches: 3,
          time_of_day: new Date().toTimeString().slice(0, 5)
        });
      } catch (err) {
        console.error('Prediction failed:', err);
      }
    },
    
    async endSession() {
      if (!this.session) return;
      
      try {
        await api.endSession(this.session.session_id, {
          completed: true,
          focus_score: 88.5
        });
        
        this.session = null;
        this.prediction = null;
      } catch (err) {
        console.error('Failed to end session:', err);
      }
    }
  }
};
</script>
```

---

## 🛡️ Error Handling

All API methods include built-in error handling:

```javascript
try {
  const data = await api.getUserDashboard('user_123');
  console.log('Success:', data);
} catch (error) {
  console.error('API Error:', error.message);
  // Handle error (show notification, retry, etc.)
}
```

**Error Types:**
- Network errors (no connection)
- HTTP errors (404, 500, etc.)
- Validation errors (invalid data)
- Server errors (backend issues)

---

## 📋 Available Methods

### Prediction API
- ✅ `postDistractionPrediction(data)` - Predict distraction
- ✅ `calculateFocusScore(data)` - Calculate focus score
- ✅ `getOptimalTimes(userId)` - Get optimal study times

### User API
- ✅ `getUserDashboard(userId)` - Get dashboard
- ✅ `getUserStats(userId, days)` - Get statistics
- ✅ `getUserProfile(userId)` - Get profile
- ✅ `updateUserProfile(userId, data)` - Update profile
- ✅ `getUserStreaks(userId)` - Get streaks
- ✅ `getUserAchievements(userId)` - Get achievements

### Session API
- ✅ `startSession(data)` - Start session
- ✅ `endSession(sessionId, data)` - End session
- ✅ `pauseSession(sessionId)` - Pause session
- ✅ `resumeSession(sessionId)` - Resume session
- ✅ `getSession(sessionId)` - Get session details

### Quiz API
- ✅ `getQuizQuestions(payload)` - Generate questions
- ✅ `submitQuiz(payload)` - Submit answers
- ✅ `getQuizHistory(userId, limit)` - Get history
- ✅ `getQuizTopics()` - Get available topics

### Health Check
- ✅ `healthCheck()` - Check API health
- ✅ `getApiInfo()` - Get API information

---

## 🔧 Configuration

### Change Base URL

Edit the `API_BASE_URL` constant in `apiHelper.js`:

```javascript
const API_BASE_URL = 'https://your-production-url.com';
```

### Add Custom Headers

Modify the `apiFetch` function:

```javascript
const defaultOptions = {
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${yourToken}`,
    ...options.headers,
  },
  ...options,
};
```

---

## 📚 TypeScript Support

For TypeScript projects, create type definitions:

```typescript
// types/api.ts
export interface DistractionPredictionData {
  session_id: string;
  time_elapsed_minutes: number;
  mouse_movements: number;
  keyboard_activity: number;
  window_switches: number;
  time_of_day: string;
}

export interface PredictionResponse {
  prediction: 'focused' | 'distracted';
  confidence: number;
  recommendations: string[];
}

// Use with API
const prediction: PredictionResponse = await api.postDistractionPrediction(data);
```

---

## ✅ Testing

### Test API Connection

```javascript
// Check if backend is running
api.healthCheck()
  .then(health => console.log('API Status:', health))
  .catch(err => console.error('API Offline:', err));
```

### Test All Endpoints

```javascript
async function testAPI() {
  try {
    // Health check
    const health = await api.healthCheck();
    console.log('✅ Health:', health);
    
    // Dashboard
    const dashboard = await api.getUserDashboard('test_user');
    console.log('✅ Dashboard:', dashboard);
    
    // Start session
    const session = await api.startSession({
      user_id: 'test_user',
      duration_minutes: 25
    });
    console.log('✅ Session:', session);
    
    console.log('All tests passed! 🎉');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAPI();
```

---

**API Helper is ready to use! 🚀**

Import it in your components and start building your FocusForge frontend!
