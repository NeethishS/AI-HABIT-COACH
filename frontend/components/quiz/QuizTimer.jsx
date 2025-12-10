'use client';

import React, { useEffect, useState } from 'react';

export default function QuizTimer({ duration, onTimeout, onTick }) {
    const [timeLeft, setTimeLeft] = useState(duration);

    useEffect(() => {
        setTimeLeft(duration);
    }, [duration]);

    useEffect(() => {
        if (timeLeft <= 0) {
            onTimeout();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    onTimeout();
                    return 0;
                }
                const newTime = prev - 1;
                if (onTick) onTick(newTime);
                return newTime;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [duration, onTimeout, onTick]);

    // Calculate progress percentage
    const progress = (timeLeft / duration) * 100;

    // Color changes based on time left
    let colorClass = 'bg-blue-500';
    if (progress <= 30) colorClass = 'bg-red-500';
    else if (progress <= 60) colorClass = 'bg-yellow-500';

    return (
        <div className="w-full space-y-2">
            <div className="flex justify-between text-sm font-medium text-gray-400">
                <span>Time Remaining</span>
                <span className={progress <= 30 ? 'text-red-400' : 'text-blue-400'}>
                    {timeLeft}s
                </span>
            </div>
            <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div
                    className={`h-full ${colorClass} transition-all duration-1000 ease-linear`}
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
}
