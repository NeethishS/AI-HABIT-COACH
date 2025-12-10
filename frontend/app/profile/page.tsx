'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { User, Mail, Target, LogOut, Trash2, Trophy, Flame, Zap, Calendar, Clock, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/apiHelper';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Profile State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dailyGoal, setDailyGoal] = useState('4');
  const [createdAt, setCreatedAt] = useState('');
  const [userId, setUserId] = useState('');

  // Preferences State
  const [strictMode, setStrictMode] = useState(false);
  const [aiDetection, setAiDetection] = useState(true);
  const [dailyReminders, setDailyReminders] = useState(true);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Stats State
  const [stats, setStats] = useState({
    totalFocusMinutes: 0,
    totalSessions: 0,
    totalQuizzes: 0,
    currentStreak: 0,
    longestStreak: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      if (authLoading || !user) return;

      try {
        setIsLoading(true);
        const [profile, dashboard, streaks, quizStats] = await Promise.all([
          api.getUserProfile(user.id),
          api.getUserDashboard(user.id),
          api.getUserStreaks(user.id),
          api.getQuizStats(user.id)
        ]);

        // Set Profile Data
        setUserId(user.id);
        setName(profile.name || user.email?.split('@')[0] || 'User');
        setEmail(user.email || profile.email || '');
        setCreatedAt(profile.created_at || new Date().toISOString());

        // Set Settings
        if (profile.settings) {
          setDailyGoal(String(profile.settings.daily_goal_minutes / 60 || 4));
          setStrictMode(profile.settings.break_rule === 'strict');
        }

        // Calculate Quiz Total
        const totalQuizzes = quizStats.by_topic ? quizStats.by_topic.reduce((acc, curr) => acc + curr.attempts, 0) : 0;

        // Set Stats
        setStats({
          totalFocusMinutes: dashboard.total_focus_time || 0,
          totalSessions: dashboard.total_sessions || 0,
          totalQuizzes: totalQuizzes,
          currentStreak: streaks.current_streak || 0,
          longestStreak: streaks.longest_streak || 0
        });

      } catch (error) {
        console.error("Failed to fetch profile data:", error);
        toast({
          title: "Error",
          description: "Failed to load profile data. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading, toast]);

  const handleSave = async () => {
    if (!user) return;

    try {
      setIsSaving(true);

      const updatedSettings = {
        daily_goal_minutes: parseInt(dailyGoal) * 60,
        break_rule: strictMode ? 'strict' : 'normal',
        theme: 'dark' // Default
      };

      await api.updateUserProfile(user.id, {
        name: name,
        settings: updatedSettings
      });

      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
    } catch (error) {
      console.error("Failed to update profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;

    if (!window.confirm("Are you sure you want to delete your account? This action is IRREVERSIBLE.")) {
      return;
    }

    try {
      setIsDeleting(true);
      await api.deleteUser(user.id);
      await logout();
      router.push('/signup');
      toast({
        title: "Account Deleted",
        description: "Your account has been permanently deleted.",
      });
    } catch (error) {
      console.error("Failed to delete account:", error);
      toast({
        title: "Error",
        description: "Failed to delete account.",
        variant: "destructive"
      });
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0D0D0F]">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
          <div className="space-y-6">
            <Skeleton className="h-12 w-48 bg-gray-800" />
            <Skeleton className="h-64 w-full bg-gray-800 rounded-2xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton className="h-32 w-full bg-gray-800 rounded-2xl" />
              <Skeleton className="h-32 w-full bg-gray-800 rounded-2xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0F] text-white">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        {/* Account Info Card */}
        <Card className="bg-[#1A1A1D] border-gray-800 mb-6">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <Avatar className="w-24 h-24 border-2 border-gray-700">
                <AvatarFallback className="bg-blue-600 text-white text-3xl font-bold">
                  {name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="text-center md:text-left flex-1">
                <h2 className="text-2xl font-bold mb-1 text-white">{name}</h2>
                <p className="text-gray-400 flex items-center justify-center md:justify-start gap-2">
                  <Mail className="w-4 h-4" /> {email}
                </p>
                <div className="mt-4 flex flex-wrap gap-4 justify-center md:justify-start text-sm text-gray-500">
                  <span className="flex items-center gap-1 bg-gray-800/50 px-3 py-1 rounded-full">
                    <Calendar className="w-3 h-3" /> Joined {new Date(createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1 bg-gray-800/50 px-3 py-1 rounded-full font-mono">
                    ID: {userId.slice(0, 8)}...
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-[#1A1A1D] border-gray-800">
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <Clock className="w-8 h-8 text-blue-400 mb-2" />
              <div className="text-2xl font-bold text-white">{Math.round(stats.totalFocusMinutes / 60)}h</div>
              <div className="text-xs text-gray-400">Focus Time</div>
            </CardContent>
          </Card>
          <Card className="bg-[#1A1A1D] border-gray-800">
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <Zap className="w-8 h-8 text-yellow-400 mb-2" />
              <div className="text-2xl font-bold text-white">{stats.totalSessions}</div>
              <div className="text-xs text-gray-400">Sessions</div>
            </CardContent>
          </Card>
          <Card className="bg-[#1A1A1D] border-gray-800">
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <Trophy className="w-8 h-8 text-purple-400 mb-2" />
              <div className="text-2xl font-bold text-white">{stats.totalQuizzes}</div>
              <div className="text-xs text-gray-400">Quizzes</div>
            </CardContent>
          </Card>
          <Card className="bg-[#1A1A1D] border-gray-800">
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <Flame className="w-8 h-8 text-orange-400 mb-2" />
              <div className="text-2xl font-bold text-white">{stats.currentStreak}</div>
              <div className="text-xs text-gray-400">Day Streak</div>
            </CardContent>
          </Card>
        </div>

        {/* Edit Profile & Preferences */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Edit Form */}
          <Card className="bg-[#1A1A1D] border-gray-800 lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-white">Edit Profile</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-300">Display Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-[#0D0D0F] border-[#2A2A2D] text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dailyGoal" className="text-gray-300">Daily Study Goal (Hours)</Label>
                <Input
                  id="dailyGoal"
                  type="number"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                  className="bg-[#0D0D0F] border-[#2A2A2D] text-white"
                  min="1"
                  max="24"
                />
              </div>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card className="bg-[#1A1A1D] border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Preferences</CardTitle>
              <CardDescription>Customize your experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base text-gray-200">Strict Mode</Label>
                  <div className="text-xs text-gray-500">Block breaks until quiz done</div>
                </div>
                <Switch checked={strictMode} onCheckedChange={setStrictMode} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base text-gray-200">AI Detection</Label>
                  <div className="text-xs text-gray-500">Monitor focus patterns</div>
                </div>
                <Switch checked={aiDetection} onCheckedChange={setAiDetection} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base text-gray-200">Reminders</Label>
                  <div className="text-xs text-gray-500">Daily goal notifications</div>
                </div>
                <Switch checked={dailyReminders} onCheckedChange={setDailyReminders} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Danger Zone */}
        <Card className="bg-red-900/10 border-red-900/30">
          <CardHeader>
            <CardTitle className="text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="text-sm text-gray-400">
              <p>Once you delete your account, there is no going back. Please be certain.</p>
            </div>
            <div className="flex gap-4 w-full sm:w-auto">
              <Button
                onClick={handleLogout}
                variant="outline"
                className="flex-1 sm:flex-none border-gray-700 hover:bg-gray-800 text-gray-300"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
              <Button
                onClick={handleDeleteAccount}
                variant="destructive"
                className="flex-1 sm:flex-none bg-red-600 hover:bg-red-700"
                disabled={isDeleting}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {isDeleting ? 'Deleting...' : 'Delete Account'}
              </Button>
            </div>
          </CardContent>
        </Card>

      </main>
    </div>
  );
}
