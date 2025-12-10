'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/apiHelper';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function FocusTimer() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    // Session state - with localStorage persistence
    const [session, setSession] = useState(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('focusSession');
            return saved ? JSON.parse(saved) : null;
        }
        return null;
    });
    const [selectedDuration, setSelectedDuration] = useState(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('focusSelectedDuration');
            return saved ? parseInt(saved) : 25;
        }
        return 25;
    });
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [isPaused, setIsPaused] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('focusIsPaused') === 'true';
        }
        return false;
    });
    const [isActive, setIsActive] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('focusIsActive') === 'true';
        }
        return false;
    });

    // UI state
    const [loading, setLoading] = useState(false);
    const [sessionFeedback, setSessionFeedback] = useState(null);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [error, setError] = useState(null);
    const [showResultModal, setShowResultModal] = useState(false);
    const [predictionResult, setPredictionResult] = useState(null);

    // Activity tracking - with localStorage persistence
    const [activityMetrics, setActivityMetrics] = useState(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('activityMetrics');
            return saved ? JSON.parse(saved) : {
                mouseMovements: 0,
                keyboardActivity: 0,
                windowSwitches: 0
            };
        }
        return {
            mouseMovements: 0,
            keyboardActivity: 0,
            windowSwitches: 0
        };
    });

    // Refs for mutable state accessed in callbacks
    const activityMetricsRef = React.useRef(activityMetrics);
    const sessionRef = React.useRef(session);

    // Sync refs
    useEffect(() => {
        activityMetricsRef.current = activityMetrics;
        if (typeof window !== 'undefined') {
            localStorage.setItem('activityMetrics', JSON.stringify(activityMetrics));
        }
    }, [activityMetrics]);

    useEffect(() => {
        sessionRef.current = session;
    }, [session]);

    // Duration options
    const durationOptions = [10, 15, 25, 45, 60];

    // Update selectedDuration in localStorage
    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('focusSelectedDuration', selectedDuration.toString());
        }
    }, [selectedDuration]);

    // End session manually
    const handleEndSession = React.useCallback(async (completed = false) => {
        const currentSession = sessionRef.current;
        if (!currentSession) return;

        setLoading(true);

        try {
            // Calculate actual duration
            let actualDuration = 0;
            if (sessionStartTimeRef.current) {
                const now = Date.now();
                const elapsedMs = now - sessionStartTimeRef.current - totalPausedTimeRef.current;
                actualDuration = Math.max(1, Math.round(elapsedMs / 60000));
            } else {
                actualDuration = selectedDuration; // Fallback
            }

            // End the session
            const response = await api.endSession(currentSession.session_id, {
                completed: completed,
                focus_score: completed ? 85 : 50,
                duration_minutes: actualDuration
            });

            // Show Feedback if available
            if (response && response.feedback) {
                // You might want to use a toast or a modal here. 
                // For now, let's use a simple alert or update state to show a modal.
                // Since I can't easily add a modal without more context, I'll use window.alert 
                // or ideally, set a state variable if there's a UI for it.
                // Let's assume there isn't one and just log it for now, 
                // OR better, let's use the existing 'toast' if available, or just alert.
                // Given the "premium" requirement, alert is bad.
                // I'll check if there's a way to show it. 
                // Actually, I'll add a simple state-based modal overlay in the return JSX.
                setSessionFeedback(response.feedback);
                setShowFeedbackModal(true);
            }

            // Get distraction prediction
            const timeElapsed = selectedDuration; // Approximate if completed
            const currentTime = new Date().toTimeString().slice(0, 5);
            const metrics = activityMetricsRef.current;

            const prediction = await api.postDistractionPrediction({
                session_id: currentSession.session_id,
                time_elapsed_minutes: timeElapsed,
                mouse_movements: metrics.mouseMovements,
                keyboard_activity: metrics.keyboardActivity,
                window_switches: metrics.windowSwitches,
                time_of_day: currentTime
            });

            setPredictionResult(prediction);
            setShowResultModal(true);

            // Reset state
            setSession(null);
            setIsActive(false);
            setIsPaused(false);
            setTimeRemaining(0);

            // Clear localStorage
            localStorage.removeItem('focusSession');
            localStorage.removeItem('focusIsActive');
            localStorage.removeItem('focusIsPaused');
            localStorage.removeItem('sessionStartTime');
            localStorage.removeItem('totalPausedTime');
            localStorage.removeItem('pauseStartTime');
            localStorage.removeItem('activityMetrics');
            localStorage.removeItem('focusSelectedDuration');

            console.log('Session ended:', prediction);
        } catch (err) {
            setError(err.message || 'Failed to end session');
            console.error('End session error:', err);
        } finally {
            setLoading(false);
        }
    }, [selectedDuration]);

    const handleAutoEndSession = React.useCallback(() => {
        handleEndSession(true);
    }, [handleEndSession]);

    // Timer refs for timestamp-based tracking - restore from localStorage
    const intervalRef = React.useRef(null);
    const sessionStartTimeRef = React.useRef(
        typeof window !== 'undefined' && localStorage.getItem('sessionStartTime')
            ? parseInt(localStorage.getItem('sessionStartTime'))
            : null
    );
    const totalPausedTimeRef = React.useRef(
        typeof window !== 'undefined' && localStorage.getItem('totalPausedTime')
            ? parseInt(localStorage.getItem('totalPausedTime'))
            : 0
    );
    const pauseStartTimeRef = React.useRef(
        typeof window !== 'undefined' && localStorage.getItem('pauseStartTime')
            ? parseInt(localStorage.getItem('pauseStartTime'))
            : null
    );

    // Calculate remaining time from timestamps
    const calculateRemainingTime = React.useCallback(() => {
        if (!sessionStartTimeRef.current) return selectedDuration * 60;

        const now = Date.now();
        const elapsedMs = now - sessionStartTimeRef.current - totalPausedTimeRef.current;
        const elapsedSeconds = Math.floor(elapsedMs / 1000);
        const remaining = Math.max(0, (selectedDuration * 60) - elapsedSeconds);

        return remaining;
    }, [selectedDuration]);

    // Timer effect - simplified with no circular dependencies
    useEffect(() => {
        if (!isActive || isPaused) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            return;
        }

        // Update timer display
        intervalRef.current = setInterval(() => {
            const remaining = calculateRemainingTime();
            setTimeRemaining(remaining);

            if (remaining <= 0) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
                handleAutoEndSession();
            }
        }, 100); // Update frequently for smooth display

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isActive, isPaused, calculateRemainingTime, handleAutoEndSession]);

    // Track user activity
    useEffect(() => {
        if (!isActive || isPaused) return;

        const handleMouseMove = () => {
            activityMetricsRef.current.mouseMovements += 1;
            setActivityMetrics(prev => ({ ...prev, mouseMovements: prev.mouseMovements + 1 }));
        };

        const handleKeyPress = () => {
            activityMetricsRef.current.keyboardActivity += 1;
            setActivityMetrics(prev => ({ ...prev, keyboardActivity: prev.keyboardActivity + 1 }));
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                activityMetricsRef.current.windowSwitches += 1;
                setActivityMetrics(prev => ({ ...prev, windowSwitches: prev.windowSwitches + 1 }));
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('keydown', handleKeyPress); // Changed from keypress to keydown
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('keydown', handleKeyPress);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [isActive, isPaused]);

    // Format time as MM:SS
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Calculate progress percentage
    const getProgress = () => {
        if (!session) return 0;
        const totalSeconds = selectedDuration * 60;
        return ((totalSeconds - timeRemaining) / totalSeconds) * 100;
    };

    // Start session
    const handleStartSession = async () => {
        setLoading(true);
        setError(null);

        try {
            const newSession = await api.startSession({
                user_id: user.id,
                duration_minutes: selectedDuration,
                session_type: 'focus'
            });

            // Initialize session state
            setSession(newSession);
            setTimeRemaining(selectedDuration * 60);
            setIsActive(true);
            setIsPaused(false);
            setActivityMetrics({
                mouseMovements: 0,
                keyboardActivity: 0,
                windowSwitches: 0
            });

            // Initialize timer tracking
            const startTime = Date.now();
            sessionStartTimeRef.current = startTime;
            totalPausedTimeRef.current = 0;
            pauseStartTimeRef.current = null;

            // Save to localStorage
            localStorage.setItem('focusSession', JSON.stringify(newSession));
            localStorage.setItem('focusIsActive', 'true');
            localStorage.setItem('focusIsPaused', 'false');
            localStorage.setItem('sessionStartTime', startTime.toString());
            localStorage.setItem('totalPausedTime', '0');
            localStorage.removeItem('pauseStartTime');
            localStorage.setItem('activityMetrics', JSON.stringify({
                mouseMovements: 0,
                keyboardActivity: 0,
                windowSwitches: 0
            }));

            console.log('Session started:', newSession);
        } catch (err) {
            setError(err.message || 'Failed to start session');
            console.error('Start session error:', err);
        } finally {
            setLoading(false);
        }
    };

    // Pause session
    const handlePauseSession = async () => {
        if (!session) return;

        try {
            await api.pauseSession(session.session_id);
            const pauseTime = Date.now();
            pauseStartTimeRef.current = pauseTime;
            setIsPaused(true);

            // Save to localStorage
            localStorage.setItem('focusIsPaused', 'true');
            localStorage.setItem('pauseStartTime', pauseTime.toString());

            console.log('Session paused');
        } catch (err) {
            console.error('Pause session error:', err);
        }
    };

    // Resume session
    const handleResumeSession = async () => {
        if (!session) return;

        try {
            await api.resumeSession(session.session_id);

            // Accumulate paused time
            if (pauseStartTimeRef.current) {
                const pauseDuration = Date.now() - pauseStartTimeRef.current;
                totalPausedTimeRef.current += pauseDuration;
                pauseStartTimeRef.current = null;

                // Save to localStorage
                localStorage.setItem('totalPausedTime', totalPausedTimeRef.current.toString());
                localStorage.removeItem('pauseStartTime');
            }

            setIsPaused(false);
            localStorage.setItem('focusIsPaused', 'false');

            console.log('Session resumed');
        } catch (err) {
            console.error('Resume session error:', err);
        }
    };

    // Close result modal
    const closeResultModal = () => {
        setShowResultModal(false);
        setPredictionResult(null);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
            <Navbar />
            <div className="p-4 md:p-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            Focus Timer
                        </h1>
                        <p className="text-gray-400 text-lg">
                            Stay focused, track your progress
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 animate-pulse">
                            <p className="font-semibold">Error:</p>
                            <p>{error}</p>
                        </div>
                    )}

                    {/* Main Timer Card */}
                    <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 md:p-12 shadow-2xl border border-gray-700/50 mb-8">
                        {!isActive ? (
                            // Duration Selection
                            <div className="space-y-8">
                                <div>
                                    <label className="block text-gray-400 mb-4 text-center text-lg">
                                        Select Session Duration
                                    </label>
                                    <div className="grid grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
                                        {durationOptions.map((duration) => (
                                            <button
                                                key={duration}
                                                onClick={() => setSelectedDuration(duration)}
                                                className={`p-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 ${selectedDuration === duration
                                                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg shadow-blue-500/50'
                                                    : 'bg-gray-700/50 hover:bg-gray-700 border border-gray-600'
                                                    }`}
                                            >
                                                {duration}m
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={handleStartSession}
                                    disabled={loading}
                                    className="w-full py-4 px-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-bold text-xl shadow-lg shadow-blue-500/50 hover:shadow-blue-500/70 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center">
                                            <svg className="animate-spin h-6 w-6 mr-3" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Starting...
                                        </span>
                                    ) : (
                                        'Start Focus Session'
                                    )}
                                </button>
                            </div>
                        ) : (
                            // Active Timer
                            <div className="space-y-8">
                                {/* Progress Ring */}
                                <div className="relative w-64 h-64 mx-auto">
                                    <svg className="transform -rotate-90 w-64 h-64">
                                        <circle
                                            cx="128"
                                            cy="128"
                                            r="120"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            fill="none"
                                            className="text-gray-700"
                                        />
                                        <circle
                                            cx="128"
                                            cy="128"
                                            r="120"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            fill="none"
                                            strokeDasharray={`${2 * Math.PI * 120}`}
                                            strokeDashoffset={`${2 * Math.PI * 120 * (1 - getProgress() / 100)}`}
                                            className="text-blue-500 transition-all duration-1000 ease-linear"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <div className="text-6xl font-bold font-mono">
                                            {formatTime(timeRemaining)}
                                        </div>
                                        <div className="text-gray-400 mt-2">
                                            {isPaused ? 'Paused' : 'Remaining'}
                                        </div>
                                    </div>
                                </div>

                                {/* Activity Metrics */}
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div className="bg-gray-700/30 rounded-lg p-3">
                                        <div className="text-2xl font-bold text-blue-400">
                                            {activityMetrics.mouseMovements}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">Mouse</div>
                                    </div>
                                    <div className="bg-gray-700/30 rounded-lg p-3">
                                        <div className="text-2xl font-bold text-purple-400">
                                            {activityMetrics.keyboardActivity}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">Keyboard</div>
                                    </div>
                                    <div className="bg-gray-700/30 rounded-lg p-3">
                                        <div className="text-2xl font-bold text-pink-400">
                                            {activityMetrics.windowSwitches}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">Switches</div>
                                    </div>
                                </div>

                                {/* Control Buttons */}
                                <div className="flex gap-4">
                                    {!isPaused ? (
                                        <button
                                            onClick={handlePauseSession}
                                            className="flex-1 py-3 px-6 bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 rounded-xl font-semibold hover:bg-yellow-500/30 transition-all duration-300"
                                        >
                                            ⏸ Pause
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleResumeSession}
                                            className="flex-1 py-3 px-6 bg-green-500/20 border border-green-500/50 text-green-400 rounded-xl font-semibold hover:bg-green-500/30 transition-all duration-300"
                                        >
                                            ▶ Resume
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleEndSession(false)}
                                        disabled={loading}
                                        className="flex-1 py-3 px-6 bg-red-500/20 border border-red-500/50 text-red-400 rounded-xl font-semibold hover:bg-red-500/30 transition-all duration-300 disabled:opacity-50"
                                    >
                                        {loading ? 'Ending...' : '⏹ End Session'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Tips Card */}
                    <div className="bg-gray-800/30 backdrop-blur-lg rounded-xl p-6 border border-gray-700/50">
                        <h3 className="text-xl font-semibold mb-4 flex items-center">
                            <span className="mr-2">💡</span>
                            Focus Tips
                        </h3>
                        <ul className="space-y-2 text-gray-400">
                            <li className="flex items-start">
                                <span className="mr-2">•</span>
                                <span>Close unnecessary tabs and applications</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">•</span>
                                <span>Put your phone on silent mode</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">•</span>
                                <span>Take short breaks between sessions</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">•</span>
                                <span>Stay hydrated and maintain good posture</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Feedback Modal */}
                {showFeedbackModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-[#1A1A1D] border border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl transform scale-100 transition-all">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <span className="text-3xl">🤖</span>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Session Analysis</h3>
                                <div className="prose prose-invert text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                                    {sessionFeedback}
                                </div>
                            </div>
                            <button
                                onClick={() => setShowFeedbackModal(false)}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-medium transition-colors"
                            >
                                Got it!
                            </button>
                        </div>
                    </div>
                )}

                {/* Result Modal */}
                {showResultModal && predictionResult && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
                        <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-700 animate-slideUp">
                            {/* Modal Header */}
                            <div className="text-center mb-6">
                                <div className="text-6xl mb-4">
                                    {predictionResult.prediction === 'focused' ? '🎯' : '😵'}
                                </div>
                                <h2 className="text-3xl font-bold mb-2">
                                    {predictionResult.prediction === 'focused' ? 'Great Focus!' : 'Distracted'}
                                </h2>
                                <div className="text-gray-400">Session Complete</div>
                            </div>

                            {/* Confidence Score */}
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-gray-400">Confidence</span>
                                    <span className="text-2xl font-bold text-blue-400">
                                        {(predictionResult.confidence * 100).toFixed(1)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-full rounded-full transition-all duration-1000"
                                        style={{ width: `${predictionResult.confidence * 100}%` }}
                                    />
                                </div>
                            </div>

                            {/* Recommendations */}
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold mb-3 text-gray-300">
                                    Recommendations
                                </h3>
                                <ul className="space-y-2">
                                    {predictionResult.recommendations.map((rec, index) => (
                                        <li
                                            key={index}
                                            className="flex items-start bg-gray-700/30 p-3 rounded-lg"
                                        >
                                            <span className="mr-2 text-blue-400">✓</span>
                                            <span className="text-gray-300">{rec}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Close Button */}
                            <button
                                onClick={closeResultModal}
                                className="w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl font-semibold shadow-lg hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105"
                            >
                                Start New Session
                            </button>
                        </div>
                    </div>
                )}

                {/* Custom Animations */}

            </div>
        </div>
    );
}
