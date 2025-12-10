'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import QuizTimer from '@/components/quiz/QuizTimer';
import QuizOption from '@/components/quiz/QuizOption';
import { useQuiz } from '@/context/QuizContext';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/apiHelper';
import { Button } from '@/components/ui/button';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

const QUESTION_DURATION = 30; // 30 seconds per question

export default function QuizStartPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { quizState, submitAnswer, nextQuestion, finishQuiz } = useQuiz();
    const [selectedOption, setSelectedOption] = useState(null);
    const [isAnswerLocked, setIsAnswerLocked] = useState(false);
    const [startTime, setStartTime] = useState(Date.now());
    const [totalTimeSpent, setTotalTimeSpent] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Redirect if no quiz state (e.g. refresh)
    useEffect(() => {
        if (!quizState.questions || quizState.questions.length === 0) {
            router.push('/quiz');
        }
    }, [quizState.questions, router]);

    const currentQuestion = quizState.questions[quizState.currentQuestionIndex];

    const handleOptionSelect = (index) => {
        if (isAnswerLocked) return;
        setSelectedOption(index);
    };

    const handleNext = useCallback(async () => {
        // Calculate time spent on this question
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        const newTotalTime = totalTimeSpent + timeSpent;
        setTotalTimeSpent(newTotalTime);

        // Submit answer (even if null/timeout)
        submitAnswer(currentQuestion.id, selectedOption);

        // Check if last question
        if (quizState.currentQuestionIndex >= quizState.questions.length - 1) {
            setIsSubmitting(true);
            try {
                // Calculate final stats locally for submission
                // Note: quizState.answers won't have the current answer yet because setState is async
                // So we combine previous answers with current one
                const finalAnswers = { ...quizState.answers, [currentQuestion.id]: selectedOption };

                let correctCount = 0;
                quizState.questions.forEach(q => {
                    const userAnswer = finalAnswers[q.id];
                    const correctAnswer = q.correct_answer !== undefined ? q.correct_answer : q.correctAnswer;

                    if (userAnswer === correctAnswer) {
                        correctCount++;
                    }
                });

                const score = Math.round((correctCount / quizState.questions.length) * 100);
                const accuracy = parseFloat(((correctCount / quizState.questions.length) * 100).toFixed(2));

                // Submit to backend
                if (user) {
                    await api.storeQuizResult({
                        user_id: user.id,
                        topic: quizState.topic,
                        score: score,
                        correct: correctCount,
                        total_questions: quizState.questions.length,
                        accuracy: accuracy,
                        answers: finalAnswers,
                        time_taken: newTotalTime
                    });
                }

                // Finish quiz in context
                finishQuiz(newTotalTime, finalAnswers);
                router.push('/quiz/results');
            } catch (error) {
                console.error('Failed to submit quiz:', error);
                // Still navigate to results even if backend fails, but maybe show error?
                // For now, just proceed so user isn't stuck
                finishQuiz(newTotalTime, finalAnswers);
                router.push('/quiz/results');
            } finally {
                setIsSubmitting(false);
            }
        } else {
            // Next question
            nextQuestion();
            // Reset local state
            setSelectedOption(null);
            setIsAnswerLocked(false);
            setStartTime(Date.now());
        }
    }, [currentQuestion, selectedOption, quizState, submitAnswer, nextQuestion, finishQuiz, router, startTime, totalTimeSpent, user]);

    const handleTimeout = useCallback(() => {
        if (!isAnswerLocked) {
            setIsAnswerLocked(true);
            // Auto move to next after a brief pause or immediately
            // We'll wait 1 second so user sees timeout
            setTimeout(() => {
                handleNext();
            }, 1000);
        }
    }, [isAnswerLocked, handleNext]);

    if (!currentQuestion) return null;

    return (
        <div className="min-h-screen bg-[#0D0D0F] text-white">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                {/* Header / Progress */}
                <div className="mb-8 space-y-4">
                    <div className="flex justify-between items-end">
                        <div>
                            <h2 className="text-sm font-medium text-blue-400 mb-1">
                                {quizState.topic} Quiz
                            </h2>
                            <h1 className="text-2xl font-bold">
                                Question {quizState.currentQuestionIndex + 1}
                                <span className="text-gray-500 text-lg font-normal"> / {quizState.questions.length}</span>
                            </h1>
                        </div>
                        <div className="text-right">
                            {/* Could add score preview here if desired */}
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1 w-full bg-gray-800 rounded-full">
                        <div
                            className="h-full bg-blue-500 rounded-full transition-all duration-300"
                            style={{ width: `${((quizState.currentQuestionIndex + 1) / quizState.questions.length) * 100}%` }}
                        />
                    </div>

                    {/* Timer */}
                    <QuizTimer
                        key={currentQuestion.id} // Reset timer on new question
                        duration={QUESTION_DURATION}
                        onTimeout={handleTimeout}
                    />
                </div>

                {/* Question Card */}
                <div className="bg-[#1A1A1D] rounded-2xl p-6 md:p-8 border border-gray-800 shadow-xl mb-8">
                    <h3 className="text-xl md:text-2xl font-semibold mb-8 leading-relaxed">
                        {currentQuestion.question}
                    </h3>

                    <div className="space-y-4">
                        {currentQuestion.options.map((option, index) => (
                            <QuizOption
                                key={index}
                                index={index}
                                option={option}
                                isSelected={selectedOption === index}
                                isDisabled={isAnswerLocked || isSubmitting}
                                onSelect={handleOptionSelect}
                            />
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end">
                    <Button
                        onClick={handleNext}
                        disabled={(selectedOption === null && !isAnswerLocked) || isSubmitting}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Submitting...' : (quizState.currentQuestionIndex === quizState.questions.length - 1 ? 'Finish Quiz' : 'Next Question')}
                        {!isSubmitting && <ArrowRightIcon className="w-5 h-5 ml-2" />}
                    </Button>
                </div>
            </main>
        </div>
    );
}
