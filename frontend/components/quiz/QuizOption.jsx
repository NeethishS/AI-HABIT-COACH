'use client';

import React from 'react';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

export default function QuizOption({ option, index, isSelected, isDisabled, onSelect }) {
    const letters = ['A', 'B', 'C', 'D'];

    return (
        <button
            onClick={() => onSelect(index)}
            disabled={isDisabled}
            className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-center justify-between group
                ${isSelected
                    ? 'border-blue-500 bg-blue-500/10 text-white shadow-lg shadow-blue-500/20'
                    : 'border-gray-700 bg-gray-800/50 text-gray-300 hover:border-gray-600 hover:bg-gray-800'
                }
                ${isDisabled && !isSelected ? 'opacity-50 cursor-not-allowed hover:border-gray-700 hover:bg-gray-800/50' : ''}
            `}
        >
            <div className="flex items-center">
                <span className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg mr-4 font-bold text-sm transition-colors
                    ${isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-gray-400 group-hover:bg-gray-600 group-hover:text-gray-300'
                    }
                `}>
                    {letters[index]}
                </span>
                <span className="text-lg">{option}</span>
            </div>

            {isSelected && (
                <CheckCircleIcon className="w-6 h-6 text-blue-500" />
            )}
        </button>
    );
}
