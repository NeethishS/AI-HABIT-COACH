
// Mock QuizContext logic
let quizState = {
    questions: [
        { id: 'q1', correct_answer: 0 },
        { id: 'q2', correct_answer: 1 },
        { id: 'q3', correct_answer: 2 }
    ],
    answers: {},
    currentQuestionIndex: 0
};

function setQuizState(updater) {
    if (typeof updater === 'function') {
        quizState = updater(quizState);
    } else {
        quizState = updater;
    }
}

function submitAnswer(questionId, answerIndex) {
    console.log(`Submitting answer for ${questionId}: ${answerIndex}`);
    setQuizState(prev => ({
        ...prev,
        answers: {
            ...prev.answers,
            [questionId]: answerIndex,
        },
    }));
}

// Simulation
async function runSimulation() {
    console.log("Starting Simulation...");

    // Q1
    submitAnswer('q1', 0);
    // Simulate React re-render/update
    console.log("State after Q1:", JSON.stringify(quizState.answers));

    // Q2
    submitAnswer('q2', 1);
    console.log("State after Q2:", JSON.stringify(quizState.answers));

    // Q3 (Last Question)
    // In the app, we calculate finalAnswers BEFORE state update finishes for the last question?
    // Actually, submitAnswer is called, then we construct finalAnswers.

    const currentQuestion = quizState.questions[2];
    const selectedOption = 2;

    // Simulate what happens in handleNext for the last question
    submitAnswer(currentQuestion.id, selectedOption);

    // NOTE: In React, quizState.answers here would still be the OLD state (Q1, Q2) 
    // because setQuizState is async.
    // So we simulate that by using the state BEFORE the last submitAnswer took effect?
    // No, in this sync script, it takes effect immediately.
    // But in React, it doesn't.

    // Let's assume quizState.answers ONLY has Q1 and Q2.
    const staleAnswers = { 'q1': 0, 'q2': 1 };

    console.log("Constructing finalAnswers with stale state...");
    const finalAnswers = { ...staleAnswers, [currentQuestion.id]: selectedOption };
    console.log("Final Answers:", JSON.stringify(finalAnswers));

    // Now verify scoring
    let correctCount = 0;
    quizState.questions.forEach(q => {
        const ans = finalAnswers[q.id];
        const corr = q.correct_answer; // Assuming backend sends snake_case

        console.log(`Checking Q ${q.id}: Ans=${ans}, Corr=${corr}`);

        if (ans == corr) {
            correctCount++;
        }
    });

    console.log("Correct Count:", correctCount);
}

runSimulation();
