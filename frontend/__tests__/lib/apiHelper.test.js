/**
 * Tests for API Helper Functions
 */

import api from '../../lib/apiHelper';

// Mock fetch globally
global.fetch = jest.fn();

describe('API Helper - Session Management', () => {
    beforeEach(() => {
        // Clear all mocks before each test
        jest.clearAllMocks();
    });

    describe('startSession', () => {
        it('should start a session successfully', async () => {
            const mockResponse = {
                session_id: 'session_123',
                user_id: 'user_456',
                duration_minutes: 25,
                started_at: '2025-11-28T10:00:00',
                status: 'active',
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await api.startSession({
                user_id: 'user_456',
                duration_minutes: 25,
            });

            expect(result).toEqual(mockResponse);
            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:8000/api/session/start',
                expect.objectContaining({
                    method: 'POST',
                })
            );
        });

        it('should handle errors when starting session', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
                statusText: 'Internal Server Error',
                json: async () => ({ detail: 'Server error' }),
            });

            await expect(
                api.startSession({ user_id: 'user_456', duration_minutes: 25 })
            ).rejects.toThrow();
        });
    });

    describe('endSession', () => {
        it('should end a session successfully', async () => {
            const mockResponse = {
                success: true,
                message: 'Session ended successfully',
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await api.endSession('session_123', {
                completed: true,
                focus_score: 85.5,
            });

            expect(result).toEqual(mockResponse);
        });
    });
});

describe('API Helper - Quiz Management', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getQuizQuestions', () => {
        it('should generate quiz questions', async () => {
            const mockQuestions = {
                questions: [
                    { question: 'Test question 1', options: ['A', 'B', 'C', 'D'] },
                    { question: 'Test question 2', options: ['A', 'B', 'C', 'D'] },
                ],
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockQuestions,
            });

            const result = await api.getQuizQuestions({
                difficulty: 'medium',
                topic: 'Python',
                count: 2,
            });

            expect(result).toEqual(mockQuestions);
            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:8000/api/quiz/generate',
                expect.objectContaining({
                    method: 'POST',
                })
            );
        });
    });

    describe('submitQuiz', () => {
        it('should submit quiz answers', async () => {
            const mockResult = {
                score: 80,
                correct: 4,
                total: 5,
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResult,
            });

            const result = await api.submitQuiz({
                user_id: 'user_123',
                session_id: 'quiz_session_456',
                questions: [],
                answers: [],
            });

            expect(result).toEqual(mockResult);
        });
    });

    describe('getQuizHistory', () => {
        it('should fetch quiz history', async () => {
            const mockHistory = {
                history: [
                    { topic: 'Python', score: 90, date: '2025-11-28' },
                    { topic: 'JavaScript', score: 85, date: '2025-11-27' },
                ],
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockHistory,
            });

            const result = await api.getQuizHistory('user_123', 10);

            expect(result).toEqual(mockHistory);
        });
    });
});

describe('API Helper - User Management', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getUserDashboard', () => {
        it('should fetch user dashboard data', async () => {
            const mockDashboard = {
                total_sessions: 50,
                total_minutes: 1250,
                average_focus_score: 82.5,
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockDashboard,
            });

            const result = await api.getUserDashboard('user_123');

            expect(result).toEqual(mockDashboard);
            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:8000/api/user/user_123/dashboard',
                expect.objectContaining({
                    method: 'GET',
                })
            );
        });
    });

    describe('getUserStats', () => {
        it('should fetch user statistics', async () => {
            const mockStats = {
                sessions_last_7_days: 10,
                minutes_last_7_days: 250,
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockStats,
            });

            const result = await api.getUserStats('user_123', 7);

            expect(result).toEqual(mockStats);
        });
    });
});

describe('API Helper - Predictions', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('postDistractionPrediction', () => {
        it('should predict distraction risk', async () => {
            const mockPrediction = {
                prediction: 'low_risk',
                probability: 0.25,
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockPrediction,
            });

            const result = await api.postDistractionPrediction({
                session_id: 'session_123',
                time_elapsed_minutes: 15,
                mouse_movements: 50,
                keyboard_activity: 100,
                window_switches: 2,
                time_of_day: '14:30',
            });

            expect(result).toEqual(mockPrediction);
        });
    });

    describe('calculateFocusScore', () => {
        it('should calculate focus score', async () => {
            const mockScore = {
                focus_score: 87.5,
                rating: 'excellent',
            };

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockScore,
            });

            const result = await api.calculateFocusScore({
                session_duration: 25,
                distractions: 1,
                completed: true,
                time_of_day: '09:00',
            });

            expect(result).toEqual(mockScore);
        });
    });
});

describe('API Helper - Error Handling', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should handle network errors', async () => {
        global.fetch.mockRejectedValueOnce(new Error('Network error'));

        await expect(api.healthCheck()).rejects.toThrow('Network error');
    });

    it('should handle 404 errors', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            statusText: 'Not Found',
            json: async () => ({ detail: 'Resource not found' }),
        });

        await expect(api.getSession('invalid_session')).rejects.toThrow();
    });

    it('should handle malformed JSON responses', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: false,
            status: 500,
            statusText: 'Internal Server Error',
            json: async () => {
                throw new Error('Invalid JSON');
            },
        });

        await expect(api.healthCheck()).rejects.toThrow();
    });
});
