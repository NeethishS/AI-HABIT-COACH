'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useQuiz } from '@/context/QuizContext';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
    CheckCircleIcon,
    XCircleIcon,
    ArrowPathIcon,
    HomeIcon,
    BookOpenIcon
} from '@heroicons/react/24/outline';

export default function QuizResultsPage() {
    const router = useRouter();
    const { quizState, resetQuiz } = useQuiz();

    // Redirect if no results
    useEffect(() => {
        if (!quizState.isComplete && quizState.questions.length === 0) {
            router.push('/quiz');
        }
    }, [quizState.isComplete, quizState.questions.length, router]);

    if (!quizState.isComplete) return null;

    const totalQuestions = quizState.questions.length;
    const correctAnswers = quizState.questions.filter(q => {
        const ans = quizState.answers[q.id];
        const corr = q.correct_answer !== undefined ? q.correct_answer : q.correctAnswer;
        return ans == corr; // Loose equality to handle potential string/number mismatch
    }).length;
    const accuracy = Math.round((correctAnswers / totalQuestions) * 100);

    // Chart Data
    const data = [
        { name: 'Correct', value: correctAnswers, color: '#3b82f6' }, // Blue
        { name: 'Incorrect', value: totalQuestions - correctAnswers, color: '#ef4444' }, // Red
    ];



    const handleRetry = () => {
        resetQuiz();
        router.push('/quiz');
    };

    const handleDashboard = () => {
        resetQuiz();
        router.push('/dashboard');
    };

    const handleRevise = () => {
        router.push(`/quiz/revise?topic=${encodeURIComponent(quizState.topic)}`);
    };

    return (
        <div className="min-h-screen bg-[#0D0D0F] text-white">
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold mb-2">Quiz Complete!</h1>
                    <p className="text-gray-400">Here's how you performed in {quizState.topic}</p>
                </div>

                {/* Score Card */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Chart */}
                    <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 flex flex-col items-center justify-center col-span-1 md:col-span-1">
                        <div className="h-48 w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {data.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="text-center">
                                    <div className="text-3xl font-bold">{accuracy}%</div>
                                    <div className="text-xs text-gray-400">Accuracy</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="bg-[#1A1A1D] rounded-2xl p-6 border border-gray-800 col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
                        <div className="bg-gray-800/30 rounded-xl p-4 flex flex-col justify-center items-center">
                            <div className="text-4xl font-bold text-blue-400 mb-1">{quizState.score}</div>
                            <div className="text-sm text-gray-400">Total Score</div>
                        </div>
                        <div className="bg-gray-800/30 rounded-xl p-4 flex flex-col justify-center items-center">
                            <div className="text-4xl font-bold text-white mb-1">{quizState.timeTaken}s</div>
                            <div className="text-sm text-gray-400">Time Taken</div>
                        </div>
                        <div className="bg-gray-800/30 rounded-xl p-4 flex flex-col justify-center items-center">
                            <div className="text-4xl font-bold text-green-400 mb-1">{correctAnswers}</div>
                            <div className="text-sm text-gray-400">Correct</div>
                        </div>
                        <div className="bg-gray-800/30 rounded-xl p-4 flex flex-col justify-center items-center">
                            <div className="text-4xl font-bold text-red-400 mb-1">{totalQuestions - correctAnswers}</div>
                            <div className="text-sm text-gray-400">Incorrect</div>
                        </div>
                    </div>
                </div>

                {/* Question Review */}
                <div className="space-y-6 mb-12">
                    <h2 className="text-xl font-semibold mb-4">Detailed Review</h2>
                    {quizState.questions.map((q, index) => {
                        const userAnswer = quizState.answers[q.id];
                        const correctAnswer = q.correct_answer !== undefined ? q.correct_answer : q.correctAnswer;
                        const isCorrect = userAnswer == correctAnswer;
                        const isSkipped = userAnswer === null || userAnswer === undefined;

                        return (
                            <div key={q.id} className={`bg-[#1A1A1D] rounded-xl p-6 border ${isCorrect ? 'border-green-500/20' : 'border-red-500/20'}`}>
                                <div className="flex items-start gap-4">
                                    <div className="flex-shrink-0 mt-1">
                                        {isCorrect ? (
                                            <CheckCircleIcon className="w-6 h-6 text-green-500" />
                                        ) : (
                                            <XCircleIcon className="w-6 h-6 text-red-500" />
                                        )}
                                    </div>
                                    <div className="flex-grow">
                                        <h3 className="text-lg font-medium mb-3">
                                            <span className="text-gray-500 mr-2">{index + 1}.</span>
                                            {q.question}
                                        </h3>

                                        <div className="space-y-2">
                                            {q.options.map((opt, optIndex) => {
                                                const isSelected = userAnswer === optIndex;
                                                const isTheCorrectAnswer = correctAnswer == optIndex;

                                                let optionClass = "p-3 rounded-lg border border-gray-700 bg-gray-800/30 text-gray-400";

                                                if (isTheCorrectAnswer) {
                                                    optionClass = "p-3 rounded-lg border border-green-500/50 bg-green-500/10 text-green-400 font-medium";
                                                } else if (isSelected && !isTheCorrectAnswer) {
                                                    optionClass = "p-3 rounded-lg border border-red-500/50 bg-red-500/10 text-red-400";
                                                }

                                                return (
                                                    <div key={optIndex} className={optionClass}>
                                                        <div className="flex justify-between items-center">
                                                            <span>{opt}</span>
                                                            {isTheCorrectAnswer && <span className="text-xs bg-green-500/20 px-2 py-1 rounded text-green-400">Correct Answer</span>}
                                                            {isSelected && !isTheCorrectAnswer && <span className="text-xs bg-red-500/20 px-2 py-1 rounded text-red-400">Your Answer</span>}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Revision Section (Stage 5 Placeholder) */}
                {accuracy < 100 && (
                    <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-2xl p-8 border border-blue-500/20 mb-8 text-center">
                        <h3 className="text-2xl font-bold mb-2">Want to improve?</h3>
                        <p className="text-gray-400 mb-6">
                            We noticed some gaps in your knowledge. Take a quick revision session to master these concepts.
                        </p>
                        <Button
                            onClick={handleRevise}
                            className="bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-xl font-semibold"
                        >
                            <BookOpenIcon className="w-5 h-5 mr-2" />
                            Start Revision
                        </Button>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 justify-center">
                    <Button
                        onClick={handleRetry}
                        variant="outline"
                        className="border-gray-700 hover:bg-gray-800 px-6 py-6 text-lg h-auto"
                    >
                        <ArrowPathIcon className="w-5 h-5 mr-2" />
                        Retry Quiz
                    </Button>
                    <Button
                        onClick={handleDashboard}
                        className="bg-blue-600 hover:bg-blue-500 px-6 py-6 text-lg h-auto"
                    >
                        <HomeIcon className="w-5 h-5 mr-2" />
                        Go to Dashboard
                    </Button>
                </div>

            </main>
        </div>
    );
}
