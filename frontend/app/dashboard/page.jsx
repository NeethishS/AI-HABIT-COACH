'use client';


import React, { useState, useEffect, useCallback } from 'react';
import api from '@/lib/apiHelper';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import {
    SparklesIcon,
    PlayIcon,
    ChartBarIcon,
    FireIcon,
    ClockIcon,
    PlusIcon,
    BookOpenIcon
} from '@heroicons/react/24/outline';

export default function Dashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    // Data state
    const [dashboardData, setDashboardData] = useState(null);
    const [statsData, setStatsData] = useState(null);
    const [streaksData, setStreaksData] = useState(null);
    const [optimalTimeData, setOptimalTimeData] = useState(null);

    // UI state
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    const fetchAllData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            // Fetch all data in parallel using Promise.allSettled
            const results = await Promise.allSettled([
                api.getUserDashboard(user.id),
                api.getUserStats(user.id, 7),
                api.getUserStreaks(user.id),
                api.getOptimalTimes(user.id)
            ]);

            const [dashboardRes, statsRes, streaksRes, optimalTimeRes] = results;

            // Helper to extract value or return default empty structure
            const getValue = (res, defaultVal) => {
                if (res.status === 'fulfilled' && res.value) return res.value;
                console.warn(`Failed to fetch data:`, res.reason);
                return defaultVal;
            };

            setDashboardData(getValue(dashboardRes, {
                average_focus_score: 0,
                total_sessions: 0,
                total_focus_time: 0,
                recent_sessions: []
            }));

            setStatsData(getValue(statsRes, {
                daily_breakdown: [],
                focused_sessions: 0,
                distracted_sessions: 0
            }));

            setStreaksData(getValue(streaksRes, {
                current_streak: 0
            }));

            setOptimalTimeData(getValue(optimalTimeRes, {
                optimal_times: []
            }));

        } catch (err) {
            console.error('Dashboard API error:', err);
            setError('Could not load dashboard data. Please check your connection.');
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Fetch all data on mount
    useEffect(() => {
        if (user) {
            fetchAllData();
        }
    }, [user, fetchAllData]);

    // Loading skeleton
    if (loading || authLoading) {
        return (
            <div className="min-h-screen bg-[#0D0D0F] text-white">
                <Navbar />
                <div className="p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="mb-8">
                            <div className="h-10 bg-gray-800 rounded w-64 mb-2 animate-pulse"></div>
                            <div className="h-6 bg-gray-800/50 rounded w-48 animate-pulse"></div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-32 bg-gray-800/50 rounded-xl animate-pulse"></div>
                            ))}
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {[1, 2].map((i) => (
                                <div key={i} className="h-80 bg-gray-800/50 rounded-xl animate-pulse"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Prepare chart data
    const pieData = [
        { name: 'Focused', value: statsData?.focused_sessions || 0, color: '#3b82f6' },
        { name: 'Distracted', value: statsData?.distracted_sessions || 0, color: '#ef4444' }
    ];

    // Handle empty pie data to avoid render issues
    const hasPieData = pieData.some(d => d.value > 0);
    const displayPieData = hasPieData ? pieData : [{ name: 'No Data', value: 1, color: '#1f2937' }];

    const hasRecentSessions = dashboardData?.recent_sessions?.length > 0;
    const hasWeeklyData = statsData?.daily_breakdown?.length > 0;

    return (
        <div className="min-h-screen bg-[#0D0D0F] text-white">
            <Navbar />

            <div className="p-4 md:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Welcome Card */}
                    <div className="mb-8 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-2xl p-8 border border-blue-500/20 relative overflow-hidden">
                        <div className="relative z-10">
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">
                                Welcome back, <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{user?.email?.split('@')[0] || 'Student'}</span>! 👋
                            </h1>
                            <p className="text-gray-400 text-lg mb-6 max-w-2xl">
                                Ready to achieve your goals today? You're on a roll!
                            </p>
                            <button
                                onClick={() => router.push('/focus')}
                                className="flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transform hover:-translate-y-0.5"
                            >
                                <PlayIcon className="w-5 h-5 mr-2" />
                                Start Focus Session
                            </button>
                        </div>
                        <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center">
                            <span className="mr-2">⚠️</span>
                            {error}
                        </div>
                    )}

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {/* Today's Focus Score */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 hover:border-blue-500/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
                                    <SparklesIcon className="w-6 h-6 text-blue-400" />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 bg-gray-800 rounded-lg text-gray-400">Today</span>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {dashboardData?.average_focus_score?.toFixed(0) || '0'}
                            </div>
                            <div className="text-sm text-gray-400 mb-3">Avg. Focus Score</div>
                            <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                                <div
                                    className="bg-blue-500 h-full rounded-full transition-all duration-1000"
                                    style={{ width: `${dashboardData?.average_focus_score || 0}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Total Sessions */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 hover:border-purple-500/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
                                    <BookOpenIcon className="w-6 h-6 text-purple-400" />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 bg-gray-800 rounded-lg text-gray-400">Total</span>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {dashboardData?.total_sessions || 0}
                            </div>
                            <div className="text-sm text-gray-400">Sessions Completed</div>
                        </div>

                        {/* Study Time */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 hover:border-green-500/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
                                    <ClockIcon className="w-6 h-6 text-green-400" />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 bg-gray-800 rounded-lg text-gray-400">Minutes</span>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {dashboardData?.total_focus_time || 0}
                            </div>
                            <div className="text-sm text-gray-400">Total Focus Time</div>
                        </div>

                        {/* Current Streak */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 hover:border-orange-500/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-orange-500/10 rounded-xl group-hover:bg-orange-500/20 transition-colors">
                                    <FireIcon className="w-6 h-6 text-orange-400" />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 bg-gray-800 rounded-lg text-gray-400">Streak</span>
                            </div>
                            <div className="text-3xl font-bold mb-1">
                                {streaksData?.current_streak || 0}
                            </div>
                            <div className="text-sm text-gray-400">Current Day Streak</div>
                        </div>
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Weekly Progress Chart */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800">
                            <h3 className="text-lg font-semibold mb-6 flex items-center">
                                <ChartBarIcon className="w-5 h-5 mr-2 text-gray-400" />
                                Weekly Progress
                            </h3>
                            <div className="h-[300px] w-full">
                                {hasWeeklyData ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={statsData.daily_breakdown}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2D" vertical={false} />
                                            <XAxis
                                                dataKey="date"
                                                stroke="#6B7280"
                                                tick={{ fill: '#6B7280', fontSize: 12 }}
                                                tickLine={false}
                                                axisLine={false}
                                                dy={10}
                                            />
                                            <YAxis
                                                stroke="#6B7280"
                                                tick={{ fill: '#6B7280', fontSize: 12 }}
                                                tickLine={false}
                                                axisLine={false}
                                                dx={-10}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: '#18181B',
                                                    border: '1px solid #27272A',
                                                    borderRadius: '12px',
                                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                                }}
                                            />
                                            <Legend />
                                            <Line
                                                type="monotone"
                                                dataKey="focus_score"
                                                stroke="#3b82f6"
                                                strokeWidth={3}
                                                dot={{ fill: '#3b82f6', r: 4, strokeWidth: 0 }}
                                                activeDot={{ r: 6 }}
                                                name="Focus Score"
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="minutes"
                                                stroke="#8b5cf6"
                                                strokeWidth={3}
                                                dot={{ fill: '#8b5cf6', r: 4, strokeWidth: 0 }}
                                                name="Minutes"
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-gray-500 bg-gray-800/20 rounded-xl border border-dashed border-gray-700">
                                        <ChartBarIcon className="w-12 h-12 mb-3 opacity-20" />
                                        <p>No activity recorded this week</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Focus vs Distraction Pie Chart */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800">
                            <h3 className="text-lg font-semibold mb-6 flex items-center">
                                <SparklesIcon className="w-5 h-5 mr-2 text-gray-400" />
                                Focus vs Distraction
                            </h3>
                            <div className="h-[300px] w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={displayPieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {displayPieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#18181B',
                                                border: '1px solid #27272A',
                                                borderRadius: '12px'
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                {/* Center Text */}
                                {hasPieData && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-white">
                                                {Math.round((pieData[0].value / (pieData[0].value + pieData[1].value)) * 100) || 0}%
                                            </div>
                                            <div className="text-xs text-gray-400">Focused</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            {hasPieData && (
                                <div className="flex justify-center gap-6 mt-4">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                                        <span className="text-sm text-gray-400">Focused ({pieData[0].value})</span>
                                    </div>
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                                        <span className="text-sm text-gray-400">Distracted ({pieData[1].value})</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Best Study Hour */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800">
                            <h3 className="text-lg font-semibold mb-6 flex items-center">
                                <ClockIcon className="w-5 h-5 mr-2 text-gray-400" />
                                Best Study Hours
                            </h3>
                            <div className="space-y-3">
                                {optimalTimeData?.optimal_times?.length > 0 ? (
                                    optimalTimeData.optimal_times.slice(0, 3).map((time, index) => (
                                        <div
                                            key={index}
                                            className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/50 flex items-center justify-between group hover:border-blue-500/30 transition-all"
                                        >
                                            <div>
                                                <div className="font-semibold text-lg mb-1">{time.time}</div>
                                                <p className="text-xs text-gray-400">{time.reason}</p>
                                            </div>
                                            <span className="text-xs font-medium bg-blue-500/10 text-blue-400 px-3 py-1.5 rounded-full">
                                                {(time.confidence * 100).toFixed(0)}% confidence
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 bg-gray-800/20 rounded-xl border border-dashed border-gray-700">
                                        <ClockIcon className="w-10 h-10 mx-auto mb-3 text-gray-600" />
                                        <p className="text-gray-400 mb-2">No patterns detected yet</p>
                                        <p className="text-xs text-gray-500">Complete more sessions to get insights</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Recent Sessions */}
                        <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold flex items-center">
                                    <BookOpenIcon className="w-5 h-5 mr-2 text-gray-400" />
                                    Recent Sessions
                                </h3>
                                {hasRecentSessions && (
                                    <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
                                        View All
                                    </button>
                                )}
                            </div>

                            <div className="space-y-3">
                                {hasRecentSessions ? (
                                    dashboardData.recent_sessions.slice(0, 5).map((session, index) => (
                                        <div
                                            key={index}
                                            className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/50 hover:bg-gray-800/50 transition-all"
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs text-gray-400 font-medium">
                                                    {new Date(session.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                </span>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${session.completed
                                                    ? 'bg-green-500/10 text-green-400'
                                                    : 'bg-yellow-500/10 text-yellow-400'
                                                    }`}>
                                                    {session.completed ? 'Completed' : 'Incomplete'}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold text-gray-200">{session.duration} min session</span>
                                                <div className="flex items-center">
                                                    <span className="text-xs text-gray-500 mr-2">Score</span>
                                                    <span className="text-blue-400 font-bold">
                                                        {session.focus_score}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 bg-gray-800/20 rounded-xl border border-dashed border-gray-700">
                                        <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <PlusIcon className="w-6 h-6 text-gray-400" />
                                        </div>
                                        <p className="text-gray-300 font-medium mb-1">No sessions yet</p>
                                        <p className="text-sm text-gray-500 mb-4">Start your journey to better focus</p>
                                        <button
                                            onClick={() => router.push('/focus')}
                                            className="text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                                        >
                                            Start First Session
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
