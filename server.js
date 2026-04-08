// server.js - Main server file
const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

// Ensure JSON files exist
async function initializeFiles() {
    try {
        await fs.access('leaderboard.json');
    } catch {
        await fs.writeFile('leaderboard.json', JSON.stringify([]));
    }
    
    try {
        await fs.access('questions.json');
    } catch {
        const initialQuestions = {
            questions: [
                {
                    id: 1,
                    type: "multiple",
                    question: "What does the prefix 'un-' mean?",
                    options: ["Again", "Not or opposite of", "Before", "Wrongly"],
                    correct: 1,
                    explanation: "The prefix 'un-' means 'not' or 'opposite of' (e.g., unhappy, unclear)"
                },
                {
                    id: 2,
                    type: "multiple",
                    question: "What does 're-' in 'rewrite' mean?",
                    options: ["Not", "Before", "Again", "Wrong"],
                    correct: 2,
                    explanation: "'Re-' means 'again' (e.g., rewrite = write again)"
                },
                {
                    id: 3,
                    type: "multiple",
                    question: "What does 'pre-' mean?",
                    options: ["After", "Before", "During", "Around"],
                    correct: 1,
                    explanation: "'Pre-' means 'before' (e.g., pregame, preview)"
                },
                {
                    id: 4,
                    type: "truefalse",
                    question: "The prefix 'mis-' means 'correctly'",
                    options: ["True", "False"],
                    correct: 1,
                    explanation: "'Mis-' means 'wrongly' or 'badly' (e.g., mistake, misunderstand)"
                },
                {
                    id: 5,
                    type: "multiple",
                    question: "What does 'dis-' in 'dislike' mean?",
                    options: ["To like", "Not or opposite of", "Very much", "Again"],
                    correct: 1,
                    explanation: "'Dis-' means 'not' or 'opposite of' (e.g., dislike, disagree)"
                },
                {
                    id: 6,
                    type: "multiple",
                    question: "What does 'over-' mean?",
                    options: ["Under", "Too much", "Not enough", "Around"],
                    correct: 1,
                    explanation: "'Over-' means 'too much' or 'excessive' (e.g., overeat, overwork)"
                },
                {
                    id: 7,
                    type: "truefalse",
                    question: "The prefix 'under-' means 'too little'",
                    options: ["True", "False"],
                    correct: 0,
                    explanation: "Yes! 'Under-' means 'too little' or 'below' (e.g., undercooked, underpaid)"
                },
                {
                    id: 8,
                    type: "multiple",
                    question: "What does 'inter-' in 'international' mean?",
                    options: ["Within", "Between", "Against", "Around"],
                    correct: 1,
                    explanation: "'Inter-' means 'between' or 'among' (e.g., international, interact)"
                },
                {
                    id: 9,
                    type: "multiple",
                    question: "What does 'sub-' mean?",
                    options: ["Above", "Below", "Around", "Through"],
                    correct: 1,
                    explanation: "'Sub-' means 'under' or 'below' (e.g., submarine, subway)"
                },
                {
                    id: 10,
                    type: "truefalse",
                    question: "The prefix 'super-' means 'above or beyond'",
                    options: ["True", "False"],
                    correct: 0,
                    explanation: "Correct! 'Super-' means 'above, beyond, or extreme' (e.g., superstar, supermarket)"
                }
            ]
        };
        await fs.writeFile('questions.json', JSON.stringify(initialQuestions, null, 2));
    }
}

// API Routes
app.get('/api/questions', async (req, res) => {
    const data = await fs.readFile('questions.json', 'utf8');
    const questions = JSON.parse(data);
    res.json(questions);
});

app.get('/api/leaderboard', async (req, res) => {
    const data = await fs.readFile('leaderboard.json', 'utf8');
    const leaderboard = JSON.parse(data);
    leaderboard.sort((a, b) => b.score - a.score);
    res.json(leaderboard.slice(0, 10));
});

app.post('/api/leaderboard', async (req, res) => {
    const { name, score } = req.body;
    const data = await fs.readFile('leaderboard.json', 'utf8');
    const leaderboard = JSON.parse(data);
    leaderboard.push({ name, score, date: new Date().toISOString() });
    leaderboard.sort((a, b) => b.score - a.score);
    await fs.writeFile('leaderboard.json', JSON.stringify(leaderboard.slice(0, 10), null, 2));
    res.json({ success: true });
});

initializeFiles().then(() => {
    app.listen(PORT, () => {
        console.log(`Game running at http://localhost:${PORT}`);
    });
});
