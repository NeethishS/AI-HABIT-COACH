'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import type { QuizTopicCardProps } from '@/types';

export default function QuizTopicCard({ topic, icon: Icon, onClick, disabled = false }: QuizTopicCardProps) {
    return (
        <Card
            className={`group relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-gray-800 bg-gray-900/50 backdrop-blur-sm ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={!disabled ? onClick : undefined}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                <div className="p-4 rounded-full bg-gray-800 group-hover:bg-gray-700 transition-colors duration-300 ring-1 ring-gray-700 group-hover:ring-gray-600">
                    <Icon className="w-8 h-8 text-blue-400 group-hover:text-blue-300 transition-colors" />
                </div>

                <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-200 transition-colors">
                        {topic}
                    </h3>
                    <p className="text-sm text-gray-400">
                        Test your knowledge in {topic}
                    </p>
                </div>

                <div className="pt-4 w-full">
                    <div className="w-full py-2 px-4 rounded-lg bg-gray-800 group-hover:bg-blue-600/20 border border-gray-700 group-hover:border-blue-500/50 flex items-center justify-center text-sm font-medium text-gray-300 group-hover:text-blue-300 transition-all duration-300">
                        Start Quiz
                        <ArrowRightIcon className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
