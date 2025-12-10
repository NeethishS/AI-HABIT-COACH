'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import api from '@/lib/apiHelper';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ArrowTrendingUpIcon, CalendarIcon, TrophyIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export default function ProgressPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [progressData, setProgressData] = useState(null);
    const [quizStats, setQuizStats] = useState(null);

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const [progress, quiz] = await Promise.allSettled([
                    api.getProgressOverview(user.id),
                    api.getQuizStats(user.id)
                ]);

                if (progress.status === 'fulfilled') {
                    setProgressData(progress.value);
                }

                if (quiz.status === 'fulfilled') {
                    setQuizStats(quiz.value);
                }
            } catch (error) {
                console.error('Failed to fetch progress data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0D0D0F] text-white">
                <Navbar />
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                    <div className="animate-pulse space-y-6">
                        <div className="h-8 bg-gray-800 rounded w-1/3"></div>
                        <div className="h-64 bg-gray-800 rounded"></div>
                        <div className="h-64 bg-gray-800 rounded"></div>
                    </div>
                </main>
            </div>
        );
    }

    const summary = progressData?.summary || {};
    const focusTrend = progressData?.focus_trend || [];
    const byTopic = quizStats?.by_topic || [];
    const weakTopics = quizStats?.recent_weak_topics || [];

    return (
        <div className="min-h-screen bg-[#0D0D0F] text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                {/* Page Header */}
                <div className="mb-12">
                    <h1 className="text-4xl font-bold mb-2">Progress Overview</h1>
                    <p className="text-gray-400 text-lg">Your study patterns, quiz performance, and improvement insights.</p>
                </div>

                {/* 30-Day Focus Trend */}
                <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 mb-8">
                    <div className="flex items-center gap-3 mb-6">
                        <ArrowTrendingUpIcon className="w-6 h-6 text-blue-400" />
                        <h2 className="text-2xl font-semibold">30-Day Focus Trend</h2>
                    </div>

                    {focusTrend.length > 0 ? (
                        <>
                            <div className="h-80 mb-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={focusTrend}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis
                                            dataKey="date"
                                            stroke="#9CA3AF"
                                            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        />
                                        <YAxis stroke="#9CA3AF" />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                            labelStyle={{ color: '#fff' }}
                                        />
                                        <Legend />
                                        <Line type="monotone" dataKey="minutes" stroke="#3b82f6" strokeWidth={2} name="Minutes" />
                                        <Line type="monotone" dataKey="sessions" stroke="#8b5cf6" strokeWidth={2} name="Sessions" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Summary Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-gray-800/30 rounded-xl p-4">
                                    <div className="text-sm text-gray-400 mb-1">Total Minutes</div>
                                    <div className="text-2xl font-bold text-blue-400">{summary.total_minutes_30d || 0}</div>
                                </div>
                                <div className="bg-gray-800/30 rounded-xl p-4">
                                    <div className="text-sm text-gray-400 mb-1">Total Sessions</div>
                                    <div className="text-2xl font-bold text-purple-400">{summary.total_sessions_30d || 0}</div>
                                </div>
                                <div className="bg-gray-800/30 rounded-xl p-4">
                                    <div className="text-sm text-gray-400 mb-1">Avg Minutes/Day</div>
                                    <div className="text-2xl font-bold text-green-400">{summary.average_minutes_per_day || 0}</div>
                                </div>
                                <div className="bg-gray-800/30 rounded-xl p-4">
                                    <div className="text-sm text-gray-400 mb-1">Best Day</div>
                                    <div className="text-lg font-bold text-yellow-400">
                                        {summary.best_day ? `${summary.best_day.minutes}m` : 'N/A'}
                                    </div>
                                    {summary.best_day && (
                                        <div className="text-xs text-gray-500">
                                            {new Date(summary.best_day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-12 text-gray-400">
                            <CalendarIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p>No focus sessions recorded in the last 30 days.</p>
                            <p className="text-sm mt-2">Start a focus session to see your progress!</p>
                        </div>
                    )}
                </div>

                {/* Quiz Performance by Topic */}
                <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 mb-8">
                    <div className="flex items-center gap-3 mb-6">
                        <TrophyIcon className="w-6 h-6 text-purple-400" />
                        <h2 className="text-2xl font-semibold">Quiz Performance by Topic</h2>
                    </div>

                    {byTopic.length > 0 ? (
                        <>
                            <div className="h-80 mb-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={byTopic}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="topic" stroke="#9CA3AF" />
                                        <YAxis stroke="#9CA3AF" domain={[0, 100]} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                            labelStyle={{ color: '#fff' }}
                                        />
                                        <Legend />
                                        <Bar dataKey="avg_score" fill="#8b5cf6" name="Average Score (%)" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Topic Summary */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {byTopic.map((topic) => (
                                    <div key={topic.topic} className="bg-gray-800/30 rounded-xl p-4">
                                        <div className="text-sm text-gray-400 mb-1">{topic.topic}</div>
                                        <div className="flex items-baseline gap-2">
                                            <div className="text-2xl font-bold text-purple-400">{topic.avg_score}%</div>
                                            <div className="text-sm text-gray-500">({topic.attempts} attempts)</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-12 text-gray-400">
                            <CheckCircleIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p>No quiz attempts recorded yet.</p>
                            <p className="text-sm mt-2">Take a quiz to track your performance!</p>
                        </div>
                    )}
                </div>

                {/* Streak Summary */}
                <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 mb-8">
                    <div className="flex items-center gap-3 mb-6">
                        <CalendarIcon className="w-6 h-6 text-green-400" />
                        <h2 className="text-2xl font-semibold">Streak Summary</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-xl p-6 border border-green-500/20">
                            <div className="text-sm text-green-400 mb-2">Current Streak</div>
                            <div className="text-4xl font-bold text-green-400">{summary.current_streak || 0}</div>
                            <div className="text-sm text-gray-400 mt-1">days</div>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 rounded-xl p-6 border border-yellow-500/20">
                            <div className="text-sm text-yellow-400 mb-2">Longest Streak</div>
                            <div className="text-4xl font-bold text-yellow-400">{summary.longest_streak || 0}</div>
                            <div className="text-sm text-gray-400 mt-1">days</div>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-xl p-6 border border-blue-500/20">
                            <div className="text-sm text-blue-400 mb-2">Avg Minutes/Day</div>
                            <div className="text-4xl font-bold text-blue-400">{summary.average_minutes_per_day || 0}</div>
                            <div className="text-sm text-gray-400 mt-1">last 30 days</div>
                        </div>
                    </div>
                </div>

                {/* Recommendations */}
                <div className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 rounded-2xl p-6 border border-purple-500/20">
                    <h2 className="text-2xl font-semibold mb-4">Recommendations</h2>

                    {weakTopics.length > 0 ? (
                        <div>
                            <p className="text-gray-300 mb-4">You're weaker in these topics. Practice more quizzes to improve:</p>
                            <div className="flex flex-wrap gap-2">
                                {weakTopics.map((topic) => (
                                    <span
                                        key={topic}
                                        className="px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-full text-red-400 text-sm font-medium"
                                    >
                                        {topic}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <div className="text-6xl mb-4">🎉</div>
                            <p className="text-xl text-green-400 font-semibold mb-2">Great job!</p>
                            <p className="text-gray-300">You're performing well across all topics. Keep up the excellent work!</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
