'use client';

import { useEffect } from 'react';
import { useTimer } from '@/hooks/useTimer';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface TimerProps {
  duration?: number;
  onComplete?: () => void;
}

export function Timer({ duration = 25, onComplete }: TimerProps) {
  const { minutes, seconds, isRunning, start, pause, reset } = useTimer(duration);

  const percentage = ((duration * 60 - (minutes * 60 + seconds)) / (duration * 60)) * 100;
  const circumference = 2 * Math.PI * 140;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Call onComplete when timer reaches zero
  useEffect(() => {
    if (minutes === 0 && seconds === 0 && onComplete) {
      onComplete();
    }
  }, [minutes, seconds, onComplete]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-80 h-80 mb-8">
        <svg className="transform -rotate-90 w-full h-full">
          <circle
            cx="160"
            cy="160"
            r="140"
            stroke="#2A2A2D"
            strokeWidth="16"
            fill="none"
          />
          <circle
            cx="160"
            cy="160"
            r="140"
            stroke="#4C82FB"
            strokeWidth="16"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-6xl font-bold tabular-nums">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          <div className="text-muted-foreground mt-2">
            {isRunning ? 'Focus Mode' : 'Ready to Start'}
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        {!isRunning ? (
          <Button
            onClick={start}
            className="bg-primary hover:bg-primary/90 text-white h-14 px-8 rounded-xl"
          >
            <Play className="w-5 h-5 mr-2" />
            Start
          </Button>
        ) : (
          <Button
            onClick={pause}
            variant="outline"
            className="border-[#2A2A2D] h-14 px-8 rounded-xl"
          >
            <Pause className="w-5 h-5 mr-2" />
            Pause
          </Button>
        )}

        <Button
          onClick={() => reset(duration)}
          variant="outline"
          className="border-[#2A2A2D] h-14 px-8 rounded-xl"
        >
          <RotateCcw className="w-5 h-5 mr-2" />
          Reset
        </Button>
      </div>
    </div>
  );
}
