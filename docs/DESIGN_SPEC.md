# FocusForge - Design Specification

This document contains the original design requirements and specifications for the AI Habit Coach frontend.

## App Overview

**AI Habit Coach** – A mobile app designed for students to improve focus, reduce distractions, and build consistent study habits.

## Design Philosophy

The app must feel:
- ✨ **Clean** - Minimal, uncluttered interface
- 🧘 **Calm** - Peaceful, not overwhelming
- 💎 **Premium** - High-quality, polished design
- 🎯 **Serious productivity** - Professional, focused
- 🚫 **Not childish** - Mature, sophisticated
- 🚫 **Not distracting** - Helps focus, not hinders
- 📚 **Encourages studying** - Motivational, supportive

## Color Palette (Dark Mode)

- **Background**: `#0A0A0A`
- **Card Background**: `#121212` – `#1A1A1A`
- **Accent Blue**: `#4C82FB`
- **Accent Green**: `#5AFF9C`
- **Text Primary**: `#FFFFFF`
- **Text Secondary**: `#A0A0A0`

## Typography

- **Font Family**: Inter / Poppins style (clean sans-serif)
- **Headings**: Bold, 24-32px
- **Body**: Regular, 14-16px
- **Captions**: 12-14px

## UI Components

### Buttons
- Large, rounded (12-20px border radius)
- High contrast
- Subtle shadow depth

### Cards
- Rounded corners (12-20px)
- Subtle, modern shadows
- Dark background with slight gradient

### Spacing
- Consistent padding: 16px, 24px, 32px
- Clean flex layouts

## Screen Specifications

### 1. Login Screen
- App name + tagline
- Email and password fields
- "Continue" button
- "Create Account" link
- Animated/glowing background element
- Navigate to Main Tabs on success

### 2. Home/Dashboard Screen

**Sections:**
- User greeting: "Welcome back, [Name]"
- Focus Score Card showing:
  - Focus Score (0-100)
  - Discipline Score (0-100)
- Large "Start Focus Session" CTA button
- Today's Study Goal: "X minutes remaining"
- Breaks Earned count
- Quick action cards:
  - Start Session
  - Quick Quiz
  - View Stats

**Navigation:**
- Bottom tabs: Home | Progress | Profile

### 3. Focus Session Screen
- Large circular countdown timer
- Pause/Stop buttons
- Motivational text
- AI distraction detection indicator (placeholder)
- Progress summary modal on completion

### 4. Distraction Quiz Screen
- Title: "Earn Your Break"
- 3 MCQ questions
- Clean, card-based question UI
- Submit button
- Result screen:
  - Pass → "Break Unlocked"
  - Fail → "Back to studying"

### 5. Progress/Analytics Screen
- Weekly statistics:
  - Total focus minutes
  - Sessions completed
  - Streak counter
- Graph (line or bar):
  - Daily focus score trend
- Insight cards:
  - "Peak focus time: 10 AM"
  - "Weak zone: 4 PM"
- Minimalistic, data-first design

### 6. Profile Screen
- User avatar + name
- Settings:
  - Daily study goal
  - Break rule (strict/normal)
  - Themes (future)
- Sign Out button

## Reusable Components

### Timer Component
- Circular animated countdown
- Configurable duration
- Auto formatting (MM:SS)

### QuizModal Component
- Card showing question
- Radio button options
- Submit callback
- Success/Fail UI

### ScoreCard Component
- Title
- Score value
- Progress ring or bar
- Smooth animations

### Analytics Graph Component
- Accepts JSON data
- Shows weekly focus trend
- Smooth transitions

## Navigation Structure

```
Stack Navigator
├── Login Screen
└── Main App
    └── Bottom Tab Navigator
        ├── Home/Dashboard
        ├── Progress/Analytics
        └── Profile
```

## Integration Placeholders

Functions to prepare (empty handlers for now):
- `startSession()`
- `endSession()`
- `updateFocusScore()`
- `submitQuizAnswers()`
- `fetchUserStats()`
- `fetchDashboardData()`

All functions should be in `hooks/` or `utils/` folders.

## Folder Structure

```
src/
├── screens/
├── components/
├── navigation/
├── hooks/
├── context/
├── utils/
└── theme/
```

## Implementation Notes

- App should run fully with mock data before backend connection
- All navigation should work
- Use placeholder/dummy data for all API calls
- Dark mode by default
- Responsive flex layouts
- Modern animations and transitions
