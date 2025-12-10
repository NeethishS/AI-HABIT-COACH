'use client';

import { QuizProvider } from '@/context/QuizContext';

export default function QuizLayout({ children }) {
    return (
        <QuizProvider>
            {children}
        </QuizProvider>
    );
}
