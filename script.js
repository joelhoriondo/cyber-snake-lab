/**
 * CYBER SNAKE - CORE SYSTEMS
 * --------------------------
 * 1. INITIALIZATION & VARIABLES
 */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 20;

let snake, food, dx, dy, score, gameLoop;

// UI Elements
const startScreen = document.getElementById('startScreen');
const gameScreen = document.getElementById('gameScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const leaderboardScreen = document.getElementById('leaderboardScreen');

/**
 * 2. EVENT LISTENERS (Navigation)
 */
document.getElementById('startBtn').addEventListener('click', startGame);

document.getElementById('leaderboardBtn').addEventListener('click', showLeaderboard);

document.getElementById('playAgainBtn').addEventListener('click', () => location.reload());

document.getElementById('backToMenuBtn').addEventListener('click', () => location.reload());

/**
 * 3. GAME ENGINE
 */
function startGame() {
    startScreen.classList.remove('active');
    gameScreen.classList.add('active');
    
    // Reset Game State
    snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}];
    food = {x: 15, y: 15};
    dx = 1; 
    dy = 0;
    score = 0;
    
    document.getElementById('score').innerText = score;
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(draw, 100);
}

function draw() {
    // Clear Canvas with Matrix Black
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate New Head Position
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};

    // Check Wall Collisions
    if (head.x < 0 || head.x >= canvas.width / gridSize || head.y < 0 || head.y >= canvas.height / gridSize) {
        return handleGameOver();
    }

    // Check Self-Collision
    if (snake.some((part, index) => index !== 0 && part.x === head.x && part.y === head.y)) {
        return handleGameOver();
    }

    snake.unshift(head);

    // Check if food is consumed
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        document.getElementById('score').innerText = score;
        generateFood();
    } else {
        snake.pop(); // Remove tail
    }

    // Render Food (Neon Red)
    ctx.fillStyle = '#ff0033';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0033';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);

    // Render Snake (Neon Cyan)
    ctx.fillStyle = '#00ffcc';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00ffcc';
    snake.forEach(part => {
        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
    });
    
    ctx.shadowBlur = 0; // Reset shadow for next frame
}

function generateFood() {
    food.x = Math.floor(Math.random() * (canvas.width / gridSize));
    food.y = Math.floor(Math.random() * (canvas.height / gridSize));
}

/**
 * 4. DATA PERSISTENCE (Local Storage)
 */
function handleGameOver() {
    clearInterval(gameLoop);
    
    // Save to Local Storage Logic
    const leaderboard = JSON.parse(localStorage.getItem('cyberSnakeLeaders')) || [];
    const alias = prompt("NEURAL LINK SEVERED. Enter your Alias:") || "ANON_USER";
    
    leaderboard.push({ name: alias, score: score });
    leaderboard.sort((a, b) => b.score - a.score);
    
    // Keep only Top 5
    const top5 = leaderboard.slice(0, 5);
    localStorage.setItem('cyberSnakeLeaders', JSON.stringify(top5));

    // Switch Screens
    gameScreen.classList.remove('active');
    gameOverScreen.classList.add('active');
    document.getElementById('finalScore').innerText = score;
}

function showLeaderboard() {
    gameOverScreen.classList.remove('active');
    leaderboardScreen.classList.add('active');
    
    const listContainer = document.getElementById('leaderboardList');
    const data = JSON.parse(localStorage.getItem('cyberSnakeLeaders')) || [];
    
    listContainer.innerHTML = data.map((entry, i) => `
        <div class="leader-item" style="display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid #00ffcc33;">
            <span>0${i+1} ${entry.name}</span>
            <span style="color: #00ffcc;">${entry.score}</span>
        </div>
    `).join('');
}

/**
 * 5. CONTROL INTERFACE
 */
window.addEventListener('keydown', e => {
    switch(e.key) {
        case 'ArrowUp':    if (dy === 0) { dx = 0; dy = -1; } break;
        case 'ArrowDown':  if (dy === 0) { dx = 0; dy = 1; } break;
        case 'ArrowLeft':  if (dx === 0) { dx = -1; dy = 0; } break;
        case 'ArrowRight': if (dx === 0) { dx = 1; dy = 0; } break;
    }
});