/**
 * FocusForge API Helper
 * Client-side API wrapper for FastAPI backend
 * Base URL: http://localhost:8000
 */

const API_BASE_URL = 'http://localhost:8000';

/**
 * Generic fetch wrapper with error handling
 * @param {string} endpoint - API endpoint path
 * @param {object} options - Fetch options
 * @returns {Promise<any>} - JSON response
 */
async function apiFetch(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    };

    try {
        const response = await fetch(url, defaultOptions);

        // Check if response is ok
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(
                errorData.detail ||
                errorData.message ||
                `HTTP ${response.status}: ${response.statusText}`
            );
        }

        // Parse JSON response
        const data = await response.json();
        return data;

    } catch (error) {
        console.error(`API Error [${endpoint}]:`, error.message);
        throw error;
    }
}

/**
 * API Helper Object
 */
const api = {

    // ============= Prediction API =============

    /**
     * Post distraction prediction
     * @param {object} data - Prediction data
     * @param {string} data.session_id - Session ID
     * @param {number} data.time_elapsed_minutes - Time elapsed
     * @param {number} data.mouse_movements - Mouse movement count
     * @param {number} data.keyboard_activity - Keyboard activity count
     * @param {number} data.window_switches - Window switch count
     * @param {string} data.time_of_day - Time of day (HH:MM format)
     * @returns {Promise<object>} - Prediction result
     */
    async postDistractionPrediction(data) {
        return await apiFetch('/api/predict/distraction', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    /**
     * Calculate focus score
     * @param {object} data - Session data
     * @param {number} data.session_duration - Duration in minutes
     * @param {number} data.distractions - Number of distractions
     * @param {boolean} data.completed - Whether session was completed
     * @param {string} data.time_of_day - Time of day (HH:MM)
     * @returns {Promise<object>} - Focus score result
     */
    async calculateFocusScore(data) {
        return await apiFetch('/api/predict/focus-score', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    /**
     * Get optimal study times for user
     * @param {string} userId - User ID
     * @returns {Promise<object>} - Optimal times
     */
    async getOptimalTimes(userId) {
        return await apiFetch(`/api/predict/optimal-time/${userId}`, {
            method: 'GET',
        });
    },

    // ============= User API =============

    /**
     * Get user dashboard data
     * @param {string} userId - User ID
     * @returns {Promise<object>} - Dashboard data
     */
    async getUserDashboard(userId) {
        return await apiFetch(`/api/user/${userId}/dashboard`, {
            method: 'GET',
        });
    },

    /**
     * Get user statistics
     * @param {string} userId - User ID
     * @param {number} days - Number of days (default: 7)
     * @returns {Promise<object>} - User stats
     */
    async getUserStats(userId, days = 7) {
        return await apiFetch(`/api/user/${userId}/stats?days=${days}`, {
            method: 'GET',
        });
    },

    /**
     * Get user profile
     * @param {string} userId - User ID
     * @returns {Promise<object>} - User profile
     */
    async getUserProfile(userId) {
        return await apiFetch(`/api/user/${userId}/profile`, {
            method: 'GET',
        });
    },

    /**
     * Update user profile
     * @param {string} userId - User ID
     * @param {object} data - Profile data
     * @returns {Promise<object>} - Updated profile
     */
    async updateUserProfile(userId, data) {
        return await apiFetch(`/api/user/${userId}/profile`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    /**
     * Delete user account
     * @param {string} userId - User ID
     * @returns {Promise<object>} - Success message
     */
    async deleteUser(userId) {
        return await apiFetch(`/api/user/${userId}`, {
            method: 'DELETE',
        });
    },

    /**
     * Get user streaks
     * @param {string} userId - User ID
     * @returns {Promise<object>} - Streak data
     */
    async getUserStreaks(userId) {
        return await apiFetch(`/api/user/${userId}/streaks`, {
            method: 'GET',
        });
    },

    /**
     * Get user achievements
     * @param {string} userId - User ID
     * @returns {Promise<object>} - Achievements
     */
    async getUserAchievements(userId) {
        return await apiFetch(`/api/user/${userId}/achievements`, {
            method: 'GET',
        });
    },

    // ============= Session API =============

    /**
     * Start a focus session
     * @param {object} data - Session data
     * @param {string} data.user_id - User ID
     * @param {number} data.duration_minutes - Session duration
     * @param {string} [data.session_type] - Session type (optional)
     * @returns {Promise<object>} - Session details
     */
    async startSession(data) {
        return await apiFetch('/api/session/start', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    /**
     * End a focus session
     * @param {string} sessionId - Session ID
     * @param {object} data - End session data
     * @param {boolean} data.completed - Whether session was completed
     * @param {number} [data.focus_score] - Focus score (optional)
     * @returns {Promise<object>} - Session result
     */
    async endSession(sessionId, data = {}) {
        return await apiFetch(`/api/session/${sessionId}/end`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    /**
     * Pause a focus session
     * @param {string} sessionId - Session ID
     * @returns {Promise<object>} - Session status
     */
    async pauseSession(sessionId) {
        return await apiFetch(`/api/session/${sessionId}/pause`, {
            method: 'POST',
        });
    },

    /**
     * Resume a focus session
     * @param {string} sessionId - Session ID
     * @returns {Promise<object>} - Session status
     */
    async resumeSession(sessionId) {
        return await apiFetch(`/api/session/${sessionId}/resume`, {
            method: 'POST',
        });
    },

    /**
     * Get session details
     * @param {string} sessionId - Session ID
     * @returns {Promise<object>} - Session details
     */
    async getSession(sessionId) {
        return await apiFetch(`/api/session/${sessionId}`, {
            method: 'GET',
        });
    },

    // ============= Quiz API =============

    /**
     * Generate quiz questions
     * @param {object} payload - Quiz generation parameters
     * @param {string} [payload.difficulty] - Difficulty level (easy/medium/hard)
     * @param {string} [payload.topic] - Topic (optional)
     * @param {number} [payload.count] - Number of questions (default: 3)
     * @returns {Promise<object>} - Quiz questions
     */
    async getQuizQuestions(payload = {}) {
        return await apiFetch('/api/quiz/generate', {
            method: 'POST',
            body: JSON.stringify({
                difficulty: payload.difficulty || 'medium',
                topic: payload.topic || null,
                count: payload.count || 3,
            }),
        });
    },

    /**
     * Generate a quiz for a specific topic (Helper wrapper)
     * @param {string} topic - Quiz topic
     * @returns {Promise<object>} - Quiz questions
     */
    async generateQuiz(topic) {
        return this.getQuizQuestions({
            topic,
            count: 5, // Default to 5 questions as per requirements
            difficulty: 'medium'
        });
    },

    /**
     * Store quiz result
     * @param {object} resultData - Quiz result data
     * @returns {Promise<object>} - Stored result
     */
    async storeQuizResult(resultData) {
        return await apiFetch('/api/quiz/submit', {
            method: 'POST',
            body: JSON.stringify(resultData),
        });
    },

    /**
     * Submit quiz answers
     * @param {object} payload - Quiz submission
     * @param {string} payload.user_id - User ID
     * @param {string} payload.session_id - Session ID
     * @param {Array} payload.questions - Questions array
     * @param {Array} payload.answers - Answers array
     * @returns {Promise<object>} - Quiz result
     */
    async submitQuiz(payload) {
        return await apiFetch('/api/quiz/submit', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    /**
     * Get quiz history
     * @param {string} userId - User ID
     * @param {number} limit - Number of attempts to retrieve (default: 10)
     * @returns {Promise<object>} - Quiz history
     */
    async getQuizHistory(userId, limit = 10) {
        return await apiFetch(`/api/quiz/history/${userId}?limit=${limit}`, {
            method: 'GET',
        });
    },

    /**
     * Get available quiz topics
     * @returns {Promise<object>} - Available topics
     */
    async getQuizTopics() {
        return await apiFetch('/api/quiz/topics', {
            method: 'GET',
        });
    },

    /**
     * Get quiz statistics by topic
     * @param {string} userId - User ID
     * @returns {Promise<object>} - Quiz stats by topic
     */
    async getQuizStats(userId) {
        return await apiFetch(`/api/quiz/stats?user_id=${userId}`, {
            method: 'GET',
        });
    },

    // ============= Progress API =============

    /**
     * Get progress overview (30-day trends and summary)
     * @param {string} userId - User ID
     * @returns {Promise<object>} - Progress overview
     */
    async getProgressOverview(userId) {
        return await apiFetch(`/api/progress/overview?user_id=${userId}`, {
            method: 'GET',
        });
    },

    // ============= Health Check =============

    /**
     * Check API health
     * @returns {Promise<object>} - Health status
     */
    async healthCheck() {
        return await apiFetch('/health', {
            method: 'GET',
        });
    },

    /**
     * Get API info
     * @returns {Promise<object>} - API information
     */
    async getApiInfo() {
        return await apiFetch('/', {
            method: 'GET',
        });
    },
};

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
}

// Export for ES6 modules
export default api;

// Also make available globally in browser
if (typeof window !== 'undefined') {
    window.FocusForgeAPI = api;
}
