# Focus Timer Page - Documentation

## 📍 Location
`frontend/app/focus/page.jsx`

## 🎯 Features

### ✅ Core Functionality
- [x] Session duration selection (10, 15, 25, 45, 60 minutes)
- [x] Start session with API integration
- [x] Live countdown timer (MM:SS format)
- [x] Pause and Resume functionality
- [x] End session with prediction analysis
- [x] Automatic session end when timer reaches 0
- [x] Activity tracking (mouse, keyboard, window switches)

### ✅ UI/UX
- [x] Dark theme with gradient backgrounds
- [x] Smooth animations and transitions
- [x] Circular progress indicator
- [x] Mobile responsive design
- [x] Loading states
- [x] Error handling
- [x] Result modal with predictions

### ✅ API Integration
- [x] `api.startSession()` - Start focus session
- [x] `api.pauseSession()` - Pause session
- [x] `api.resumeSession()` - Resume session
- [x] `api.endSession()` - End session
- [x] `api.postDistractionPrediction()` - Get ML prediction

---

## 🎨 Design Elements

### Color Scheme
- **Background:** Gradient from gray-900 to gray-800
- **Primary:** Blue-500 to Purple-600 gradient
- **Cards:** Gray-800 with backdrop blur
- **Text:** White with gray-400 for secondary

### Components
1. **Duration Selector** - Grid of duration buttons
2. **Timer Display** - Large circular progress ring
3. **Activity Metrics** - Real-time tracking display
4. **Control Buttons** - Pause/Resume/End
5. **Result Modal** - Prediction results with recommendations
6. **Tips Card** - Focus tips for users

---

## 🔧 How It Works

### 1. Session Start
```javascript
User selects duration → Clicks "Start" → API call → Timer starts
```

### 2. During Session
```javascript
Timer counts down → Activity tracked → Progress ring updates
```

### 3. Session End
```javascript
User clicks "End" or timer reaches 0 → 
API calls endSession() → 
API calls postDistractionPrediction() → 
Modal shows results
```

---

## 📊 State Management

### Session State
- `session` - Current session object
- `selectedDuration` - Selected duration in minutes
- `timeRemaining` - Remaining time in seconds
- `isPaused` - Pause state
- `isActive` - Session active state

### UI State
- `loading` - Loading indicator
- `error` - Error message
- `showResultModal` - Modal visibility
- `predictionResult` - Prediction data

### Activity Tracking
- `mouseMovements` - Mouse movement count
- `keyboardActivity` - Keyboard press count
- `windowSwitches` - Window/tab switch count

---

## 🎯 Usage Example

### Basic Usage
```jsx
import FocusTimer from '@/app/focus/page';

function App() {
  return <FocusTimer />;
}
```

### With User Context
```jsx
// Update the userId state to use actual user from context
const [userId] = useState(user.id); // From auth context
```

---

## 🔄 Activity Tracking

The component tracks user activity during the session:

1. **Mouse Movements** - Increments on every mouse move
2. **Keyboard Activity** - Increments on every key press
3. **Window Switches** - Increments when user switches tabs/windows

This data is sent to the ML model for distraction prediction.

---

## 📱 Responsive Design

### Mobile (< 768px)
- Single column layout
- Smaller timer (w-64)
- Compact buttons
- Full-width cards

### Desktop (≥ 768px)
- Optimized spacing
- Larger timer display
- Better grid layouts
- Enhanced animations

---

## 🎨 Animations

### Custom Animations
- **fadeIn** - Modal entrance (0.3s)
- **slideUp** - Modal content (0.4s)
- **Progress Ring** - Smooth circular progress (1s)
- **Button Hover** - Scale transform (0.3s)

### Tailwind Animations
- `animate-pulse` - Error messages
- `animate-spin` - Loading spinner
- `transition-all` - Smooth state changes

---

## 🛡️ Error Handling

### Network Errors
```javascript
try {
  await api.startSession(data);
} catch (err) {
  setError(err.message);
  // Display error banner
}
```

### Session Errors
- Failed to start → Show error message
- Failed to pause → Log to console
- Failed to end → Show error, keep session active

---

## 🧪 Testing

### Manual Testing
1. Start a session with each duration
2. Test pause/resume functionality
3. Test manual end session
4. Test auto-end when timer reaches 0
5. Verify activity tracking
6. Check modal display
7. Test on mobile devices

### API Testing
```javascript
// Check if backend is running
api.healthCheck()
  .then(() => console.log('✅ Backend connected'))
  .catch(() => console.error('❌ Backend offline'));
```

---

## 🚀 Future Enhancements

### Planned Features
- [ ] Sound notifications when session ends
- [ ] Break timer after focus session
- [ ] Session history view
- [ ] Custom duration input
- [ ] Session templates (Pomodoro, Deep Work, etc.)
- [ ] Focus music integration
- [ ] Distraction blocking
- [ ] Real-time distraction alerts
- [ ] Session statistics dashboard
- [ ] Achievement badges

### Technical Improvements
- [ ] Add TypeScript types
- [ ] Implement service worker for offline support
- [ ] Add unit tests
- [ ] Optimize re-renders
- [ ] Add accessibility features (ARIA labels)
- [ ] Implement keyboard shortcuts
- [ ] Add session persistence (localStorage)

---

## 📋 Dependencies

### Required
- React 18+
- Next.js 13+ (App Router)
- Tailwind CSS
- `@/lib/apiHelper` - API client

### Optional
- React Context for user authentication
- React Query for API state management
- Framer Motion for advanced animations

---

## 🎯 Key Code Sections

### Timer Logic
```javascript
useEffect(() => {
  let interval = null;
  if (isActive && !isPaused && timeRemaining > 0) {
    interval = setInterval(() => {
      setTimeRemaining((time) => time - 1);
    }, 1000);
  }
  return () => clearInterval(interval);
}, [isActive, isPaused, timeRemaining]);
```

### Progress Calculation
```javascript
const getProgress = () => {
  const totalSeconds = selectedDuration * 60;
  return ((totalSeconds - timeRemaining) / totalSeconds) * 100;
};
```

### Activity Tracking
```javascript
useEffect(() => {
  const handleMouseMove = () => {
    setActivityMetrics(prev => ({
      ...prev,
      mouseMovements: prev.mouseMovements + 1
    }));
  };
  // ... more event listeners
}, [isActive, isPaused]);
```

---

## 🔗 Related Files

- `frontend/lib/apiHelper.js` - API client
- `frontend/lib/api.js` - Alternative API client
- `backend/api/sessions.py` - Session endpoints
- `backend/api/predict.py` - Prediction endpoints

---

## 📝 Notes

### Important
- User ID is currently hardcoded as `'user_123'`
- Update to use actual user from authentication context
- Activity tracking is basic - enhance for production
- Consider adding session persistence

### Performance
- Timer uses `setInterval` - accurate to ~1 second
- Activity tracking throttled by event frequency
- Modal animations are CSS-based (performant)

---

## ✅ Checklist

### Before Deployment
- [ ] Replace hardcoded user ID with auth context
- [ ] Test all API endpoints
- [ ] Verify mobile responsiveness
- [ ] Test error scenarios
- [ ] Add loading states
- [ ] Implement proper error messages
- [ ] Add analytics tracking
- [ ] Test accessibility
- [ ] Optimize bundle size
- [ ] Add SEO metadata

---

**Focus Timer is ready to use! 🎯**

Navigate to `/focus` to start your first focus session!
