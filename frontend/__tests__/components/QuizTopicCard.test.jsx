/**
 * Tests for QuizTopicCard Component
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import QuizTopicCard from '../../components/quiz/QuizTopicCard';
import { BeakerIcon } from '@heroicons/react/24/outline';

describe('QuizTopicCard', () => {
    const mockOnClick = jest.fn();
    const defaultProps = {
        topic: 'Science',
        icon: BeakerIcon,
        onClick: mockOnClick,
        disabled: false,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders topic name correctly', () => {
        render(<QuizTopicCard {...defaultProps} />);

        expect(screen.getByText('Science')).toBeInTheDocument();
        expect(screen.getByText('Test your knowledge in Science')).toBeInTheDocument();
    });

    it('renders start quiz button', () => {
        render(<QuizTopicCard {...defaultProps} />);

        expect(screen.getByText('Start Quiz')).toBeInTheDocument();
    });

    it('calls onClick when card is clicked', () => {
        render(<QuizTopicCard {...defaultProps} />);

        const card = screen.getByText('Science').closest('.group');
        fireEvent.click(card);

        expect(mockOnClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when disabled', () => {
        render(<QuizTopicCard {...defaultProps} disabled={true} />);

        const card = screen.getByText('Science').closest('.group');
        fireEvent.click(card);

        expect(mockOnClick).not.toHaveBeenCalled();
    });

    it('applies disabled styles when disabled prop is true', () => {
        const { container } = render(<QuizTopicCard {...defaultProps} disabled={true} />);

        const card = container.querySelector('.opacity-50');
        expect(card).toBeInTheDocument();
    });

    it('renders icon component', () => {
        const { container } = render(<QuizTopicCard {...defaultProps} />);

        // Check if icon is rendered (BeakerIcon should be in the DOM)
        const icon = container.querySelector('svg');
        expect(icon).toBeInTheDocument();
    });
});
