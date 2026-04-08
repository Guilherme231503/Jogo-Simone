// public/game.js
class EnglishGame {
    constructor() {
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.timer = null;
        this.timeLeft = 30;
        this.answered = false;
        this.settings = this.loadSettings();
        this.audioContext = null;
        this.init();
    }

    async init() {
        await this.loadQuestions();
        this.loadLeaderboard();
        this.setupEventListeners();
        this.displayQuestion();
    }

    loadSettings() {
        const defaultSettings = {
            languageMode: 'normal',
            timerDuration: 30,
            soundEffect: true
        };
        
        const saved = localStorage.getItem('gameSettings');
        return saved ? JSON.parse(saved) : defaultSettings;
    }

    saveSettings() {
        localStorage.setItem('gameSettings', JSON.stringify(this.settings));
    }

    async loadQuestions() {
        try {
            const response = await fetch('/api/questions');
            const data = await response.json();
            this.questions = data.questions;
            document.getElementById('totalQ').textContent = this.questions.length;
        } catch (error) {
            console.error('Error loading questions:', error);
        }
    }

    async loadLeaderboard() {
        try {
            const response = await fetch('/api/leaderboard');
            const leaderboard = await response.json();
            this.displayLeaderboard(leaderboard);
        } catch (error) {
            console.error('Error loading leaderboard:', error);
        }
    }

    displayLeaderboard(leaderboard) {
        const leaderboardList = document.getElementById('leaderboardList');
        if (leaderboardList) {
            leaderboardList.innerHTML = leaderboard.map((entry, index) => `
                <div class="leaderboard-item" style="animation-delay: ${index * 0.05}s">
                    <span class="rank">#${index + 1}</span>
                    <span class="name">${this.escapeHtml(entry.name)}</span>
                    <span class="score">${entry.score} pts</span>
                </div>
            `).join('');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    translateText(text, isQuestion = true) {
const translations = {
    "What does the prefix 'un-' mean?": "O que significa o prefixo 'un-'?",
    "What does 're-' mean?": "O que significa 're-'?",
    "What does 'pre-' mean?": "O que significa 'pre-'?",
    "The prefix 'mis-' means 'wrongly'": "O prefixo 'mis-' significa 'erradamente'",
    "What does 'dis-' mean?": "O que significa 'dis-'?",
    "What does 'over-' mean?": "O que significa 'over-'?",
    "The prefix 'under-' means 'too little'": "O prefixo 'under-' significa 'muito pouco'",
    "What does 'inter-' mean?": "O que significa 'inter-'?",
    "What does 'sub-' mean?": "O que significa 'sub-'?",
    "The prefix 'super-' means 'above or beyond'": "O prefixo 'super-' significa 'acima ou além'",

    "What does 'anti-' mean?": "O que significa 'anti-'?",
    "What does 'auto-' mean?": "O que significa 'auto-'?",
    "The prefix 'bi-' means 'two'": "O prefixo 'bi-' significa 'dois'",
    "What does 'tri-' mean?": "O que significa 'tri-'?",
    "What does 'mono-' mean?": "O que significa 'mono-'?",
    "The prefix 'multi-' means 'many'": "O prefixo 'multi-' significa 'muitos'",
    "What does 'non-' mean?": "O que significa 'non-'?",
    "What does 'co-' mean?": "O que significa 'co-'?",
    "The prefix 'ex-' means 'former'": "O prefixo 'ex-' significa 'anterior'",
    "What does 'post-' mean?": "O que significa 'post-'?",

    "What does 'semi-' mean?": "O que significa 'semi-'?",
    "The prefix 'hyper-' means 'too much or excessive'": "O prefixo 'hyper-' significa 'excessivo'",
    "What does 'hypo-' mean?": "O que significa 'hypo-'?",
    "What does 'trans-' mean?": "O que significa 'trans-'?",
    "The prefix 'circum-' means 'around'": "O prefixo 'circum-' significa 'ao redor'"
};

        if (this.settings.languageMode === 'translated') {
            return translations[text] || text;
        } else if (this.settings.languageMode === 'semi' && isQuestion) {
            return `${text} (${translations[text] || text})`;
        }
        return text;
    }

    displayQuestion() {
        if (this.currentQuestionIndex >= this.questions.length) {
            this.endGame();
            return;
        }

        this.answered = false;
        const question = this.questions[this.currentQuestionIndex];
        
        // Display question with translation
        const questionText = this.translateText(question.question, true);
        document.getElementById('questionText').textContent = questionText;
        document.getElementById('currentQ').textContent = this.currentQuestionIndex + 1;
        
        // Display options with translation for semi mode
        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option-btn';
            
            let displayText = option;
            if (this.settings.languageMode === 'semi' && index === question.correct) {
                displayText = `${option} (${this.translateOption(option)})`;
            } else if (this.settings.languageMode === 'translated') {
                displayText = this.translateOption(option);
            }
            
            button.textContent = displayText;
            button.onclick = () => this.checkAnswer(index);
            optionsContainer.appendChild(button);
        });
        
        // Reset and start timer
        this.resetTimer();
        this.startTimer();
        
        // Hide next button and explanation
        document.getElementById('nextBtn').style.display = 'none';
        document.getElementById('explanation').style.display = 'none';
    }

    translateOption(option) {
const translations = {
    "Again": "Novamente",
    "Not or opposite of": "Não ou oposto de",
    "Before": "Antes",
    "Wrongly": "Erradamente",
    "Not": "Não",
    "Wrong": "Errado",
    "After": "Depois",
    "During": "Durante",
    "Around": "Ao redor",
    "True": "Verdadeiro",
    "False": "Falso",
    "To like": "Gostar",
    "Very much": "Muito",
    "Too much": "Demais",
    "Not enough": "Insuficiente",
    "Too little": "Muito pouco",
    "Within": "Dentro",
    "Between": "Entre",
    "Against": "Contra",
    "Above": "Acima",
    "Below": "Abaixo",
    "Through": "Através",
    "Under": "Sob",

    "For": "A favor",
    "Self": "Próprio",
    "Together": "Junto",
    "Many": "Muitos",
    "One": "Um",
    "Two": "Dois",
    "Three": "Três",
    "Four": "Quatro",
    "None": "Nenhum",
    "Half": "Metade",
    "Alone": "Sozinho",
    "Former": "Anterior",
    "Full": "Completo",
    "Double": "Dobro",
    "Across": "Através / ao longo de"
};
        
        return translations[option] || option;
    }

    startTimer() {
        this.timer = setInterval(() => {
            if (!this.answered) {
                this.timeLeft--;
                const timerElement = document.getElementById('timer');
                timerElement.textContent = this.timeLeft;
                
                // Add warning classes
                if (this.timeLeft <= 10) {
                    timerElement.classList.add('warning');
                    if (this.timeLeft <= 5) {
                        timerElement.classList.add('danger');
                    }
                }
                
                if (this.timeLeft <= 0) {
                    this.clearTimer();
                    this.timeOut();
                }
            }
        }, 1000);
    }

    resetTimer() {
        this.clearTimer();
        this.timeLeft = this.settings.timerDuration;
        const timerElement = document.getElementById('timer');
        timerElement.textContent = this.timeLeft;
        timerElement.classList.remove('warning', 'danger');
    }

    clearTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    timeOut() {
        this.answered = true;
        this.playSound('wrong');
        this.disableOptions();
        this.showExplanation(false);
        document.getElementById('nextBtn').style.display = 'block';
    }

    checkAnswer(selectedIndex) {
        if (this.answered) return;
        
        this.answered = true;
        this.clearTimer();
        
        const question = this.questions[this.currentQuestionIndex];
        const isCorrect = selectedIndex === question.correct;
        
        if (isCorrect) {
            const points = Math.floor(10 + (this.timeLeft / this.settings.timerDuration) * 10);
            this.score += points;
            document.getElementById('score').textContent = this.score;
            this.playSound('correct');
            this.highlightOption(selectedIndex, true);
        } else {
            this.playSound('wrong');
            this.highlightOption(selectedIndex, false);
            this.highlightOption(question.correct, true);
        }
        
        this.showExplanation(isCorrect);
        document.getElementById('nextBtn').style.display = 'block';
    }

    highlightOption(index, isCorrect) {
        const options = document.getElementsByClassName('option-btn');
        if (options[index]) {
            options[index].classList.add(isCorrect ? 'correct' : 'wrong');
        }
    }

    disableOptions() {
        const options = document.getElementsByClassName('option-btn');
        for (let option of options) {
            option.disabled = true;
        }
    }

    showExplanation(isCorrect) {
        const question = this.questions[this.currentQuestionIndex];
        const explanationDiv = document.getElementById('explanation');
        
        let message = isCorrect ? '✅ Correct! ' : '❌ Incorrect! ';
        message += this.translateText(question.explanation, false);
        
        explanationDiv.textContent = message;
        explanationDiv.style.display = 'block';
    }

    playSound(type) {
        if (!this.settings.soundEffect) return;
        
        // Simple beep sounds using Web Audio API
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        if (type === 'correct') {
            oscillator.frequency.value = 880;
            gainNode.gain.value = 0.3;
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.00001, this.audioContext.currentTime + 0.5);
            oscillator.stop(this.audioContext.currentTime + 0.5);
        } else {
            oscillator.frequency.value = 440;
            gainNode.gain.value = 0.3;
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.00001, this.audioContext.currentTime + 0.3);
            oscillator.stop(this.audioContext.currentTime + 0.3);
        }
    }

    nextQuestion() {
        this.currentQuestionIndex++;
        this.displayQuestion();
    }

    endGame() {
        this.clearTimer();
        document.getElementById('endGameModal').style.display = 'block';
        document.getElementById('finalScore').textContent = this.score;
    }

    async saveScore() {
        const playerName = document.getElementById('playerName').value.trim();
        if (!playerName) {
            alert('Please enter your name!');
            return;
        }
        
        try {
            await fetch('/api/leaderboard', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: playerName, score: this.score })
            });
            document.getElementById('endGameModal').style.display = 'none';
            this.resetGame();
        } catch (error) {
            console.error('Error saving score:', error);
        }
    }

    resetGame() {
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answered = false;
        document.getElementById('score').textContent = '0';
        this.displayQuestion();
    }

    setupEventListeners() {
        // Next button
        document.getElementById('nextBtn').onclick = () => this.nextQuestion();
        
        // Settings modal
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModal = document.getElementById('settingsModal');
        const closeBtns = document.getElementsByClassName('close');
        
        settingsBtn.onclick = () => {
            document.getElementById('languageMode').value = this.settings.languageMode;
            document.getElementById('timerDuration').value = this.settings.timerDuration;
            document.getElementById('soundEffect').checked = this.settings.soundEffect;
            settingsModal.style.display = 'block';
        };
        
        document.getElementById('saveSettings').onclick = () => {
            this.settings.languageMode = document.getElementById('languageMode').value;
            this.settings.timerDuration = parseInt(document.getElementById('timerDuration').value);
            this.settings.soundEffect = document.getElementById('soundEffect').checked;
            this.saveSettings();
            settingsModal.style.display = 'none';
            this.resetGame();
        };
        
        // Leaderboard modal
        const leaderboardBtn = document.getElementById('leaderboardBtn');
        const leaderboardModal = document.getElementById('leaderboardModal');
        
        leaderboardBtn.onclick = () => {
            this.loadLeaderboard();
            leaderboardModal.style.display = 'block';
        };
        
        // End game modal buttons
        document.getElementById('saveScore').onclick = () => this.saveScore();
        document.getElementById('playAgain').onclick = () => {
            document.getElementById('endGameModal').style.display = 'none';
            this.resetGame();
        };
        
        // Close modals
        for (let closeBtn of closeBtns) {
            closeBtn.onclick = () => {
                settingsModal.style.display = 'none';
                leaderboardModal.style.display = 'none';
            };
        }
        
        // Click outside modal to close
        window.onclick = (event) => {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        };
    }
}

// Start the game when page loads
window.onload = () => {
    new EnglishGame();
};
