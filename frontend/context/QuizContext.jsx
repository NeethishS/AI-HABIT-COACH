'use client';

import React, { createContext, useContext, useState } from 'react';

const QuizContext = createContext({});

export const useQuiz = () => {
    const context = useContext(QuizContext);
    if (!context) {
        throw new Error('useQuiz must be used within QuizProvider');
    }
    return context;
};

export const QuizProvider = ({ children }) => {
    const [quizState, setQuizState] = useState({
        topic: '',
        questions: [],
        currentQuestionIndex: 0,
        answers: {},
        score: 0,
        isComplete: false,
        isLoading: false,
        timeTaken: 0,
    });

    const startQuiz = (topic, questions) => {
        setQuizState({
            topic,
            questions,
            currentQuestionIndex: 0,
            answers: {},
            score: 0,
            isComplete: false,
            isLoading: false,
            timeTaken: 0,
        });
    };

    const submitAnswer = (questionId, answerIndex) => {
        setQuizState(prev => ({
            ...prev,
            answers: {
                ...prev.answers,
                [questionId]: answerIndex,
            },
        }));
    };

    const nextQuestion = () => {
        setQuizState(prev => ({
            ...prev,
            currentQuestionIndex: prev.currentQuestionIndex + 1,
        }));
    };

    const finishQuiz = (timeTaken, finalAnswers = null) => {
        // Use provided finalAnswers or fall back to state
        const answersToUse = finalAnswers || quizState.answers;

        // Calculate score
        const correctAnswers = quizState.questions.filter(
            q => answersToUse[q.id] === (q.correct_answer !== undefined ? q.correct_answer : q.correctAnswer)
        ).length;
        const score = Math.round((correctAnswers / quizState.questions.length) * 100);

        setQuizState(prev => ({
            ...prev,
            answers: answersToUse, // Ensure we save the complete answers
            score,
            timeTaken,
            isComplete: true,
        }));
    };

    const resetQuiz = () => {
        setQuizState({
            topic: '',
            questions: [],
            currentQuestionIndex: 0,
            answers: {},
            score: 0,
            isComplete: false,
            isLoading: false,
            timeTaken: 0,
        });
    };

    const setLoading = (isLoading) => {
        setQuizState(prev => ({
            ...prev,
            isLoading,
        }));
    };

    const value = {
        quizState,
        startQuiz,
        submitAnswer,
        nextQuestion,
        finishQuiz,
        resetQuiz,
        setLoading,
    };

    return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
};
