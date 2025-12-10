/**
 * Shared TypeScript Type Definitions
 * Central location for all type definitions used across the application
 */

// ============= User Types =============

export interface User {
    id: string;
    email: string;
    name?: string;
    created_at: string;
    updated_at?: string;
}

export interface UserProfile extends User {
    avatar_url?: string;
    bio?: string;
    preferences?: UserPreferences;
}

export interface UserPreferences {
    theme?: 'light' | 'dark' | 'system';
    notifications_enabled?: boolean;
    default_session_duration?: number;
}

// ============= Session Types =============

export interface Session {
    session_id: string;
    user_id: string;
    duration_minutes: number;
    started_at: string;
    ended_at?: string;
    status: 'active' | 'paused' | 'completed' | 'cancelled';
    focus_score?: number;
    completed: boolean;
}

export interface StartSessionRequest {
    user_id: string;
    duration_minutes: number;
    session_type?: string;
}

export interface EndSessionRequest {
    focus_score: number;
    completed: boolean;
}

export interface SessionResponse {
    session_id: string;
    user_id: string;
    duration_minutes: number;
    started_at: string;
    status: string;
}

// ============= Quiz Types =============

export interface QuizQuestion {
    question: string;
    options: string[];
    correct_answer: string;
    explanation?: string;
}

export interface Quiz {
    id: string;
    topic: string;
    difficulty: 'easy' | 'medium' | 'hard';
    questions: QuizQuestion[];
    created_at: string;
}

export interface QuizAttempt {
    id: string;
    user_id: string;
    quiz_id: string;
    topic: string;
    score: number;
    total_questions: number;
    correct_answers: number;
    completed_at: string;
}

export interface QuizGenerationRequest {
    difficulty?: 'easy' | 'medium' | 'hard';
    topic?: string;
    count?: number;
}

export interface QuizSubmissionRequest {
    user_id: string;
    session_id: string;
    topic: string;
    questions: QuizQuestion[];
    answers: string[];
    score: number;
}

export interface QuizStats {
    topic: string;
    attempts: number;
    average_score: number;
    best_score: number;
    last_attempt_date?: string;
}

// ============= Progress Types =============

export interface DailyActivity {
    date: string;
    total_minutes: number;
    sessions: number;
    average_focus_score: number;
}

export interface ProgressSummary {
    total_sessions: number;
    total_minutes: number;
    average_focus_score: number;
    current_streak: number;
    longest_streak: number;
}

export interface ProgressOverview {
    activity: DailyActivity[];
    summary: ProgressSummary;
    quiz_stats: QuizStats[];
}

// ============= Prediction Types =============

export interface DistractionPredictionRequest {
    session_id: string;
    time_elapsed_minutes: number;
    mouse_movements: number;
    keyboard_activity: number;
    window_switches: number;
    time_of_day: string;
}

export interface DistractionPredictionResponse {
    prediction: 'low_risk' | 'medium_risk' | 'high_risk';
    probability: number;
    confidence: number;
    recommendations?: string[];
}

export interface FocusScoreRequest {
    session_duration: number;
    distractions: number;
    completed: boolean;
    time_of_day: string;
}

export interface FocusScoreResponse {
    focus_score: number;
    rating: 'poor' | 'fair' | 'good' | 'excellent';
    insights?: string[];
}

export interface OptimalTime {
    hour: number;
    score: number;
    label: string;
}

export interface OptimalTimesResponse {
    optimal_times: OptimalTime[];
    recommendations: string[];
}

// ============= Dashboard Types =============

export interface DashboardData {
    user: UserProfile;
    recent_sessions: Session[];
    progress_summary: ProgressSummary;
    quiz_performance: QuizStats[];
    optimal_times: OptimalTime[];
}

// ============= API Response Types =============

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

export interface ApiError {
    detail: string;
    status_code: number;
}

// ============= Component Props Types =============

export interface QuizTopicCardProps {
    topic: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
    disabled?: boolean;
}

export interface SessionTimerProps {
    duration: number;
    onComplete: () => void;
    onPause?: () => void;
    onResume?: () => void;
}

// ============= Utility Types =============

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
}
