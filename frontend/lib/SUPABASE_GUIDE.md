# Supabase Client - Usage Guide

## ✅ Status: Ready to Use

The Supabase client is already set up and configured in your frontend!

**Location:** `frontend/lib/supabaseClient.js`

---

## 🔧 Configuration

### Environment Variables

Add these to your `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Get your credentials:**
1. Go to https://supabase.com
2. Open your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 📦 Package Installed

```bash
✓ @supabase/supabase-js@2.58.0
```

---

## 🚀 Usage

### Import the Client

```javascript
import { supabase } from '@/lib/supabaseClient';
```

Or import specific helpers:

```javascript
import { supabase, auth, db, realtime } from '@/lib/supabaseClient';
```

---

## 🔐 Authentication

### Sign Up
```javascript
import { auth } from '@/lib/supabaseClient';

const { user, session } = await auth.signUp(
  'user@example.com',
  'password123',
  { name: 'John Doe' } // optional user data
);
```

### Sign In
```javascript
const { user, session } = await auth.signIn(
  'user@example.com',
  'password123'
);
```

### Sign Out
```javascript
await auth.signOut();
```

### Get Current User
```javascript
const user = await auth.getCurrentUser();
console.log(user);
```

### Get Session
```javascript
const session = await auth.getSession();
console.log(session);
```

### Listen to Auth Changes
```javascript
const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event);
  console.log('Session:', session);
});

// Unsubscribe when done
subscription.unsubscribe();
```

### Reset Password
```javascript
await auth.resetPassword('user@example.com');
```

### Update User
```javascript
await auth.updateUser({
  email: 'newemail@example.com',
  password: 'newpassword',
  data: { name: 'New Name' }
});
```

---

## 💾 Database Operations

### Get User Profile
```javascript
import { db } from '@/lib/supabaseClient';

const profile = await db.getUserProfile(userId);
console.log(profile);
```

### Update User Profile
```javascript
await db.updateUserProfile(userId, {
  name: 'John Doe',
  avatar_url: 'https://...',
  bio: 'Student'
});
```

### Get User Settings
```javascript
const settings = await db.getUserSettings(userId);
console.log(settings);
```

### Update User Settings
```javascript
await db.updateUserSettings(userId, {
  daily_goal_minutes: 240,
  break_rule: 'normal',
  notifications_enabled: true
});
```

### Get User Sessions
```javascript
const sessions = await db.getUserSessions(userId, 10); // last 10
console.log(sessions);
```

### Get User Stats
```javascript
const stats = await db.getUserStats(userId, 7); // last 7 days
console.log(stats);
```

### Get User Streaks
```javascript
const streaks = await db.getUserStreaks(userId);
console.log(streaks);
```

---

## 🔄 Real-time Subscriptions

### Subscribe to Session Updates
```javascript
import { realtime } from '@/lib/supabaseClient';

const channel = realtime.subscribeToSessions(userId, (payload) => {
  console.log('Session update:', payload);
  // Handle new, updated, or deleted sessions
});

// Unsubscribe when done
realtime.unsubscribe(channel);
```

### Subscribe to Stats Updates
```javascript
const channel = realtime.subscribeToStats(userId, (payload) => {
  console.log('Stats update:', payload);
  // Handle stats changes
});

// Unsubscribe when done
realtime.unsubscribe(channel);
```

---

## 🎯 Direct Supabase Queries

For custom queries, use the `supabase` object directly:

```javascript
import { supabase } from '@/lib/supabaseClient';

// Select
const { data, error } = await supabase
  .from('focus_sessions')
  .select('*')
  .eq('user_id', userId)
  .order('started_at', { ascending: false })
  .limit(5);

// Insert
const { data, error } = await supabase
  .from('focus_sessions')
  .insert({
    user_id: userId,
    duration_minutes: 25,
    started_at: new Date().toISOString()
  });

// Update
const { data, error } = await supabase
  .from('focus_sessions')
  .update({ completed: true })
  .eq('id', sessionId);

// Delete
const { data, error } = await supabase
  .from('focus_sessions')
  .delete()
  .eq('id', sessionId);
```

---

## 📋 Complete Example - React Component

```javascript
'use client';

import { useState, useEffect } from 'react';
import { supabase, auth, db } from '@/lib/supabaseClient';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get current user
    const getUser = async () => {
      const currentUser = await auth.getCurrentUser();
      setUser(currentUser);
      
      if (currentUser) {
        // Get user profile
        const userProfile = await db.getUserProfile(currentUser.id);
        setProfile(userProfile);
      }
      
      setLoading(false);
    };

    getUser();

    // Listen to auth changes
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await auth.signOut();
  };

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <div>Please sign in</div>;
  }

  return (
    <div>
      <h1>Profile</h1>
      <p>Email: {user.email}</p>
      <p>Name: {profile?.name}</p>
      <button onClick={handleSignOut}>Sign Out</button>
    </div>
  );
}
```

---

## 🛡️ Error Handling

All methods throw errors, so use try-catch:

```javascript
try {
  const user = await auth.signIn(email, password);
  console.log('Success:', user);
} catch (error) {
  console.error('Error:', error.message);
  // Show error to user
}
```

---

## 🔗 Available Exports

```javascript
import { 
  supabase,    // Main Supabase client
  auth,        // Authentication helpers
  db,          // Database helpers
  realtime     // Real-time subscriptions
} from '@/lib/supabaseClient';
```

---

## 📚 Database Tables

Based on your schema (`database/schema.md`):

- `users` - User accounts
- `user_settings` - User preferences
- `focus_sessions` - Study sessions
- `quiz_attempts` - Quiz history
- `user_stats` - Daily statistics
- `streaks` - Streak tracking

---

## ✅ Setup Checklist

- [x] Supabase client created
- [x] Package installed (@supabase/supabase-js)
- [x] Auth helpers available
- [x] Database helpers available
- [x] Real-time subscriptions available
- [ ] Add environment variables to `.env.local`
- [ ] Create Supabase project
- [ ] Run SQL schema from `database/schema.md`
- [ ] Test authentication
- [ ] Test database queries

---

## 🚀 Next Steps

1. **Create `.env.local`** in frontend directory
2. **Add Supabase credentials** from your project
3. **Run database schema** in Supabase SQL editor
4. **Test authentication** in your app
5. **Start using database helpers** in components

---

**Your Supabase client is ready to use! 🎉**

Just add your environment variables and start building!
