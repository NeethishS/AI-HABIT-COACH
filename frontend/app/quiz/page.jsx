'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import QuizTopicCard from '@/components/quiz/QuizTopicCard';
import { useQuiz } from '@/context/QuizContext';
import api from '@/lib/apiHelper';
import {
    CodeBracketIcon,
    CpuChipIcon,
    CircleStackIcon,
    CommandLineIcon,
    CalculatorIcon
} from '@heroicons/react/24/outline';

const TOPICS = [
    { id: 'Programming', name: 'Programming', icon: CodeBracketIcon },
    { id: 'DSA', name: 'DSA', icon: CircleStackIcon },
    { id: 'DBMS', name: 'DBMS', icon: CircleStackIcon }, // Reusing icon, could be different
    { id: 'OS', name: 'Operating Systems', icon: CpuChipIcon },
    { id: 'Aptitude', name: 'Aptitude', icon: CalculatorIcon },
];

export default function QuizPage() {
    const router = useRouter();
    const { startQuiz, setLoading, quizState } = useQuiz();

    const handleTopicSelect = async (topicId) => {
        setLoading(true);
        try {
            // Generate quiz questions
            const response = await api.generateQuiz(topicId);

            // Start quiz in context
            // Assuming response.questions is the array of questions
            // If response is just the array, use response directly
            const questions = response.questions || response;

            startQuiz(topicId, questions);
            router.push('/quiz/start');
        } catch (error) {
            console.error('Failed to generate quiz:', error);
            // Ideally show a toast or error message here
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0D0D0F] text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Choose Your Challenge
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Select a topic to test your knowledge and sharpen your skills.
                    </p>
                </div>

                {quizState.isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-400 animate-pulse">Generating your quiz...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {TOPICS.map((topic) => (
                            <QuizTopicCard
                                key={topic.id}
                                topic={topic.name}
                                icon={topic.icon}
                                onClick={() => handleTopicSelect(topic.id)}
                            />
                        ))}
                    </div>
                )}

                {/* Custom Topic Section */}
                {!quizState.isLoading && (
                    <div className="mt-16 max-w-2xl mx-auto">
                        <div className="bg-[#1A1A1D] rounded-2xl p-8 border border-gray-800 text-center">
                            <h2 className="text-2xl font-bold mb-4">Have a specific topic in mind?</h2>
                            <p className="text-gray-400 mb-6">
                                Enter any topic and our AI will generate a custom quiz for you.
                            </p>

                            <div className="flex gap-4">
                                <input
                                    type="text"
                                    placeholder="e.g., Quantum Physics, Ancient Rome, Python Decorators..."
                                    className="flex-1 bg-gray-800 border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && e.target.value.trim()) {
                                            handleTopicSelect(e.target.value.trim());
                                        }
                                    }}
                                    id="custom-topic-input"
                                />
                                <button
                                    onClick={() => {
                                        const input = document.getElementById('custom-topic-input');
                                        if (input && input.value.trim()) {
                                            handleTopicSelect(input.value.trim());
                                        }
                                    }}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                                >
                                    Generate
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
