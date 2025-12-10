import { cn } from '@/lib/utils';

interface ScoreCardProps {
  title: string;
  score: number;
  maxScore?: number;
  color?: 'blue' | 'green';
  subtitle?: string;
}

export function ScoreCard({
  title,
  score,
  maxScore = 100,
  color = 'blue',
  subtitle
}: ScoreCardProps) {
  const percentage = (score / maxScore) * 100;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const colorClasses = {
    blue: 'text-[#4C82FB]',
    green: 'text-[#2DE38C]',
  };

  const strokeColors = {
    blue: '#4C82FB',
    green: '#2DE38C',
  };

  return (
    <div className="bg-[#1A1A1D] rounded-2xl p-6 card-shadow hover:scale-[1.02] transition-transform">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">{title}</h3>

      <div className="flex items-center justify-between">
        <div>
          <div className={cn('text-4xl font-bold', colorClasses[color])}>
            {score}
          </div>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>

        <div className="relative w-24 h-24">
          <svg className="transform -rotate-90" width="96" height="96">
            <circle
              cx="48"
              cy="48"
              r="45"
              stroke="#2A2A2D"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="48"
              cy="48"
              r="45"
              stroke={strokeColors[color]}
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-semibold">{Math.round(percentage)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
