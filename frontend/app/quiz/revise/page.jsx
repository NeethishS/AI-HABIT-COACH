'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import QuizOption from '@/components/quiz/QuizOption';
import api from '@/lib/apiHelper';
import { Button } from '@/components/ui/button';
import { ArrowRightIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

export default function RevisionPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const topic = searchParams.get('topic');

    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        if (!topic) {
            router.push('/quiz');
            return;
        }

        const fetchRevisionQuestions = async () => {
            try {
                // Fetch 3 questions for revision
                const response = await api.getQuizQuestions({
                    topic,
                    count: 3,
                    difficulty: 'medium' // Could be 'hard' or specific subtopics in future
                });

                const rawQuestions = response.questions || response;
                const fetchedQuestions = rawQuestions.map(q => ({
                    ...q,
                    correctAnswer: q.correctAnswer !== undefined ? q.correctAnswer : q.correct_answer
                }));
                setQuestions(fetchedQuestions);
            } catch (error) {
                console.error('Failed to load revision:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchRevisionQuestions();
    }, [topic, router]);

    const handleOptionSelect = (index) => {
        if (isAnswered) return;
        setSelectedOption(index);
        setIsAnswered(true);

        if (index === questions[currentIndex].correctAnswer) {
            setScore(prev => prev + 1);
        }
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setIsComplete(true);
        }
    };

    const handleFinish = () => {
        router.push('/dashboard');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0D0D0F] text-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (isComplete) {
        return (
            <div className="min-h-screen bg-[#0D0D0F] text-white">
                <Navbar />
                <main className="max-w-2xl mx-auto px-4 pt-32 text-center">
                    <div className="bg-[#1A1A1D] rounded-2xl p-8 border border-gray-800">
                        <h1 className="text-3xl font-bold mb-4">Revision Complete!</h1>
                        <p className="text-gray-400 mb-8">
                            You got {score} out of {questions.length} correct.
                            {score === questions.length ? " Excellent work!" : " Keep practicing!"}
                        </p>
                        <Button
                            onClick={handleFinish}
                            className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-xl"
                        >
                            Back to Dashboard
                        </Button>
                    </div>
                </main>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];

    return (
        <div className="min-h-screen bg-[#0D0D0F] text-white">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                <div className="mb-8">
                    <h2 className="text-blue-400 font-medium mb-2">Revision Mode: {topic}</h2>
                    <div className="flex justify-between items-end mb-4">
                        <h1 className="text-2xl font-bold">
                            Question {currentIndex + 1} / {questions.length}
                        </h1>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1 w-full bg-gray-800 rounded-full">
                        <div
                            className="h-full bg-purple-500 rounded-full transition-all duration-300"
                            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                        />
                    </div>
                </div>

                <div className="bg-[#1A1A1D] rounded-2xl p-6 md:p-8 border border-gray-800 shadow-xl mb-8">
                    <h3 className="text-xl font-semibold mb-8">{currentQuestion.question}</h3>

                    <div className="space-y-4">
                        {currentQuestion.options.map((option, index) => {
                            let optionClass = "w-full p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-center justify-between ";

                            if (isAnswered) {
                                if (index === currentQuestion.correctAnswer) {
                                    optionClass += "border-green-500 bg-green-500/10 text-green-400";
                                } else if (selectedOption === index) {
                                    optionClass += "border-red-500 bg-red-500/10 text-red-400";
                                } else {
                                    optionClass += "border-gray-800 opacity-50";
                                }
                            } else {
                                optionClass += "border-gray-700 hover:border-gray-600 hover:bg-gray-800";
                            }

                            return (
                                <button
                                    key={index}
                                    onClick={() => handleOptionSelect(index)}
                                    disabled={isAnswered}
                                    className={optionClass}
                                >
                                    <span>{option}</span>
                                    {isAnswered && index === currentQuestion.correctAnswer && (
                                        <CheckCircleIcon className="w-6 h-6 text-green-500" />
                                    )}
                                    {isAnswered && selectedOption === index && index !== currentQuestion.correctAnswer && (
                                        <XCircleIcon className="w-6 h-6 text-red-500" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {isAnswered && (
                    <div className="flex justify-end animate-in fade-in slide-in-from-bottom-4">
                        <Button
                            onClick={handleNext}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl shadow-lg"
                        >
                            {currentIndex === questions.length - 1 ? 'Finish Revision' : 'Next Question'}
                            <ArrowRightIcon className="w-5 h-5 ml-2" />
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
}
