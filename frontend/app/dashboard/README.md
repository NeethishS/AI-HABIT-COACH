# Dashboard Page - Documentation

## 📍 Location
`frontend/app/dashboard/page.jsx`

## 🎯 Features

### ✅ Data Visualization
- [x] Today's Focus Score (large gradient card)
- [x] Weekly Progress Chart (line chart with Recharts)
- [x] Focus vs Distraction (pie chart)
- [x] Total Sessions (stat card)
- [x] Total Study Minutes (stat card)
- [x] Current Streak (streak counter with fire emoji)
- [x] Best Study Hours (recommendation cards)
- [x] Recent Sessions (list of last 5 sessions)

### ✅ API Integration
- [x] `api.getUserDashboard(userId)` - Dashboard data
- [x] `api.getUserStats(userId, 7)` - 7-day statistics
- [x] `api.getUserStreaks(userId)` - Streak information
- [x] `api.getOptimalTimes(userId)` - Best study times

### ✅ UI/UX
- [x] Dark theme with gradients
- [x] Loading skeletons
- [x] Error handling with retry
- [x] Mobile responsive
- [x] Smooth card animations
- [x] Hover effects
- [x] Progress bars
- [x] Color-coded status badges

---

## 📊 Components

### 1. Stats Cards (Top Row)
```
┌─────────────┬─────────────┬─────────────┬─────────────┐
│ Focus Score │ Sessions    │ Study Time  │ Streak      │
│    85.5     │     45      │   1,125     │     7🔥     │
│ ████████░░  │ +14 week    │   minutes   │ Best: 14    │
└─────────────┴─────────────┴─────────────┴─────────────┘
```

### 2. Charts (Middle Row)
```
┌──────────────────────┬──────────────────────┐
│ Weekly Progress      │ Focus vs Distraction │
│ (Line Chart)         │ (Pie Chart)          │
│ - Focus Score        │ - Focused: 71%       │
│ - Minutes            │ - Distracted: 29%    │
└──────────────────────┴──────────────────────┘
```

### 3. Details (Bottom Row)
```
┌──────────────────────┬──────────────────────┐
│ Best Study Hours     │ Recent Sessions      │
│ - 09:00-11:00 (92%)  │ - 11/28: 25min (92)  │
│ - 14:00-16:00 (78%)  │ - 11/27: 45min (88)  │
│ - 20:00-22:00 (65%)  │ - 11/27: 25min (76)  │
└──────────────────────┴──────────────────────┘
```

---

## 🎨 Design Elements

### Color Scheme
- **Primary Gradient:** Blue-500 → Purple-600
- **Focus Card:** Blue-500/20 → Purple-600/20
- **Streak Card:** Orange-500/20 → Red-600/20
- **Background:** Gray-900 → Gray-800
- **Cards:** Gray-800/50 with backdrop blur

### Animations
- **Card Hover:** Scale 1.05 (300ms)
- **Loading:** Pulse animation
- **Progress Bar:** 1s transition
- **Border Hover:** Color change (300ms)

---

## 📡 API Calls

### On Page Load
```javascript
Promise.all([
  api.getUserDashboard(userId),
  api.getUserStats(userId, 7),
  api.getUserStreaks(userId),
  api.getOptimalTimes(userId)
])
```

### Fallback Data
If API fails, uses mock data:
- 45 total sessions
- 1,125 minutes
- 85.5 average score
- 7-day streak
- 5 recent sessions
- 7 days of stats

---

## 📱 Responsive Layout

### Mobile (< 768px)
- Single column layout
- Stacked cards
- Smaller charts
- Full-width components

### Tablet (768px - 1024px)
- 2-column grid for stats
- Side-by-side charts
- Optimized spacing

### Desktop (> 1024px)
- 4-column grid for stats
- 2-column charts
- 2-column bottom row
- Maximum width: 1280px

---

## 🔄 Data Flow

### 1. Initial Load
```
Component Mount → fetchAllData() → API Calls → Set State → Render
```

### 2. Loading State
```
Show skeleton cards → Pulse animation → Wait for data
```

### 3. Success State
```
Data received → Parse data → Render charts → Show animations
```

### 4. Error State
```
API fails → Show error message → Retry button → Re-fetch
```

---

## 📊 Chart Configuration

### Line Chart (Weekly Progress)
```javascript
<LineChart data={statsData.daily_breakdown}>
  <Line dataKey="focus_score" stroke="#3b82f6" />
  <Line dataKey="minutes" stroke="#8b5cf6" />
</LineChart>
```

**Data Format:**
```javascript
[
  { date: '11/22', sessions: 2, minutes: 50, focus_score: 85 },
  { date: '11/23', sessions: 1, minutes: 25, focus_score: 78 },
  ...
]
```

### Pie Chart (Focus vs Distraction)
```javascript
<PieChart>
  <Pie data={pieData} />
</PieChart>
```

**Data Format:**
```javascript
[
  { name: 'Focused', value: 10, color: '#3b82f6' },
  { name: 'Distracted', value: 4, color: '#ef4444' }
]
```

---

## 🎯 Key Features

### 1. Today's Focus Score Card
- Large gradient background
- Animated progress bar
- Percentage display
- Hover scale effect

### 2. Weekly Progress Chart
- 7-day line chart
- Dual metrics (score + minutes)
- Interactive tooltips
- Grid background

### 3. Focus vs Distraction Pie
- Color-coded segments
- Percentage labels
- Legend below
- Hover effects

### 4. Best Study Hours
- Top 3 optimal times
- Confidence percentage
- Reasoning text
- Hover border effect

### 5. Recent Sessions
- Last 5 sessions
- Completion status
- Focus score
- Duration display

---

## 🛡️ Error Handling

### Network Errors
```javascript
try {
  await api.getUserDashboard(userId);
} catch (err) {
  setError(err.message);
  // Show error UI with retry button
}
```

### Fallback Strategy
```javascript
api.getUserDashboard(userId)
  .catch(() => generateMockDashboard())
```

### Retry Mechanism
```javascript
<button onClick={fetchAllData}>
  Retry
</button>
```

---

## 🧪 Testing

### Manual Tests
1. ✓ Load dashboard with all data
2. ✓ Test loading skeletons
3. ✓ Test error state
4. ✓ Test retry functionality
5. ✓ Test responsive layout
6. ✓ Test chart interactions
7. ✓ Test hover effects

### API Tests
```javascript
// Test all endpoints
api.getUserDashboard('user_123')
api.getUserStats('user_123', 7)
api.getUserStreaks('user_123')
api.getOptimalTimes('user_123')
```

---

## 🚀 Usage

### Access Dashboard
```
http://localhost:3000/dashboard
```

### With User Context
```javascript
// Update userId from auth
const [userId] = useState(user.id);
```

### Refresh Data
```javascript
// Click refresh button or call
fetchAllData();
```

---

## 📦 Dependencies

### Required
- React 18+
- Next.js 13+
- Recharts (charts)
- Tailwind CSS
- `@/lib/apiHelper`

### Chart Library
```bash
npm install recharts
```

---

## 🎨 Customization

### Change Colors
```javascript
// Primary gradient
from-blue-500 to-purple-600

// Focus card
from-blue-500/20 to-purple-600/20

// Streak card
from-orange-500/20 to-red-600/20
```

### Modify Stats Period
```javascript
// Change from 7 days to 30 days
api.getUserStats(userId, 30)
```

### Add More Charts
```javascript
import { BarChart, Bar } from 'recharts';

<BarChart data={data}>
  <Bar dataKey="sessions" fill="#3b82f6" />
</BarChart>
```

---

## 📝 Data Structure

### Dashboard Data
```javascript
{
  user_id: string,
  total_sessions: number,
  total_focus_time: number,
  average_focus_score: number,
  current_streak: number,
  recent_sessions: [
    {
      id: number,
      date: string,
      duration: number,
      focus_score: number,
      completed: boolean
    }
  ]
}
```

### Stats Data
```javascript
{
  period: string,
  total_sessions: number,
  total_minutes: number,
  average_focus_score: number,
  focused_sessions: number,
  distracted_sessions: number,
  daily_breakdown: [
    {
      date: string,
      sessions: number,
      minutes: number,
      focus_score: number
    }
  ]
}
```

### Streaks Data
```javascript
{
  current_streak: number,
  longest_streak: number,
  last_session_date: string
}
```

### Optimal Time Data
```javascript
{
  user_id: string,
  optimal_times: [
    {
      time: string,
      confidence: number,
      reason: string
    }
  ]
}
```

---

## 🔗 Related Files

- `frontend/lib/apiHelper.js` - API client
- `backend/api/user.py` - User endpoints
- `backend/api/predict.py` - Prediction endpoints

---

## ✅ Checklist

### Before Deployment
- [ ] Replace hardcoded user ID
- [ ] Test all API endpoints
- [ ] Verify chart responsiveness
- [ ] Test error scenarios
- [ ] Optimize chart performance
- [ ] Add analytics tracking
- [ ] Test accessibility
- [ ] Add loading indicators

---

**Dashboard is ready to use! 📊**

Navigate to `/dashboard` to view your focus analytics!
