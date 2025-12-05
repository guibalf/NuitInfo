// Global Score Manager
const ScoreManager = {
    getScore: () => parseInt(localStorage.getItem('nirdScore') || '0'),
    addScore: (points) => {
        const current = ScoreManager.getScore();
        const newScore = Math.max(0, current + points); // Prevent negative score
        localStorage.setItem('nirdScore', newScore);
        ScoreManager.updateDisplay();

        // Visual feedback for score change
        const feedback = document.createElement('div');
        feedback.className = 'score-feedback';
        feedback.innerText = points > 0 ? `+${points}` : points;
        feedback.style.color = points > 0 ? '#22c55e' : '#ef4444';
        document.body.appendChild(feedback);
        setTimeout(() => feedback.remove(), 1000);
    },
    updateDisplay: () => {
        const displays = document.querySelectorAll('.global-score-value');
        displays.forEach(d => d.innerText = ScoreManager.getScore());
    }
};

// Loader Animation (Image Particles)
window.addEventListener('load', () => {
    ScoreManager.updateDisplay(); // Init score display

    const loader = document.querySelector('.loader-wrapper');
    const canvas = document.getElementById('loaderCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = 'logo.png';

    img.onload = () => {
        canvas.width = 300;
        canvas.height = 300;

        // Draw image to hidden canvas to get pixel data
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 300;
        tempCanvas.height = 300;
        const tempCtx = tempCanvas.getContext('2d');

        // Draw scaled image centered
        const scale = Math.min(250 / img.width, 250 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        tempCtx.drawImage(img, (300 - w) / 2, (300 - h) / 2, w, h);

        const imageData = tempCtx.getImageData(0, 0, 300, 300);
        const particles = [];

        // Create particles from non-transparent pixels
        for (let y = 0; y < 300; y += 4) { // Step 4 for performance
            for (let x = 0; x < 300; x += 4) {
                const index = (y * 300 + x) * 4;
                const alpha = imageData.data[index + 3];
                if (alpha > 128) {
                    const r = imageData.data[index];
                    const g = imageData.data[index + 1];
                    const b = imageData.data[index + 2];
                    particles.push({
                        x: Math.random() * 300, // Start random
                        y: Math.random() * 300,
                        targetX: x,
                        targetY: y,
                        color: `rgb(${r},${g},${b})`,
                        size: 2
                    });
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, 300, 300);
            let allSettled = true;

            particles.forEach(p => {
                const dx = p.targetX - p.x;
                const dy = p.targetY - p.y;

                p.x += dx * 0.1;
                p.y += dy * 0.1;

                if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) allSettled = false;

                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, p.size, p.size);
            });

            if (!allSettled || !loader.classList.contains('hidden')) {
                requestAnimationFrame(animate);
            }
        }

        animate();

        setTimeout(() => {
            loader.classList.add('hidden');
        }, 2500);
    };
});

document.addEventListener('DOMContentLoaded', () => {
    // Burger Menu Logic
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');

    if (burger) {
        burger.addEventListener('click', () => {
            nav.classList.toggle('active');
            burger.classList.toggle('toggle');
        });
    }

    // Memory Game Logic
    const memoryGrid = document.querySelector('.memory-grid');
    if (memoryGrid) {
        const cards = [
            { name: 'Inclusion', icon: '🤝', desc: 'Accès pour tous' },
            { name: 'Responsabilité', icon: '🛡️', desc: 'Données protégées' },
            { name: 'Durabilité', icon: '🌱', desc: 'Matériel durable' },
            { name: 'Linux', icon: '🐧', desc: 'Système libre' },
            { name: 'Souveraineté', icon: '🇫🇷', desc: 'Indépendance' },
            { name: 'Éducation', icon: '🎓', desc: 'Apprendre autrement' }
        ];

        // Duplicate and shuffle
        let gameCards = [...cards, ...cards];
        gameCards.sort(() => 0.5 - Math.random());

        let hasFlippedCard = false;
        let lockBoard = false;
        let firstCard, secondCard;

        gameCards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.classList.add('memory-card');
            cardElement.dataset.name = card.name;

            cardElement.innerHTML = `
                <div class="front-face">
                    <div>
                        <div style="font-size: 2rem;">${card.icon}</div>
                        <div>${card.name}</div>
                        <div style="font-size: 0.7rem; font-weight: normal;">${card.desc}</div>
                    </div>
                </div>
                <div class="back-face">?</div>
            `;

            cardElement.addEventListener('click', flipCard);
            memoryGrid.appendChild(cardElement);
        });

        function flipCard() {
            if (lockBoard) return;
            if (this === firstCard) return;

            this.classList.add('flip');

            if (!hasFlippedCard) {
                hasFlippedCard = true;
                firstCard = this;
                return;
            }

            secondCard = this;
            checkForMatch();
        }

        function checkForMatch() {
            let isMatch = firstCard.dataset.name === secondCard.dataset.name;
            isMatch ? disableCards() : unflipCards();
        }

        function disableCards() {
            firstCard.removeEventListener('click', flipCard);
            secondCard.removeEventListener('click', flipCard);

            firstCard.classList.add('matched');
            secondCard.classList.add('matched');

            ScoreManager.addScore(100); // Add points!

            resetBoard();
        }

        function unflipCards() {
            lockBoard = true;
            setTimeout(() => {
                firstCard.classList.remove('flip');
                secondCard.classList.remove('flip');
                ScoreManager.addScore(-30); // Penalty!
                resetBoard();
            }, 1000);
        }

        function resetBoard() {
            [hasFlippedCard, lockBoard] = [false, false];
            [firstCard, secondCard] = [null, null];
        }
    }

    // Laser Game Logic
    const laserContainer = document.getElementById('laserGameContainer');
    if (laserContainer) {
        const cursor = document.getElementById('laserCursor');
        const startBtn = document.getElementById('startLaser');
        let gameActive = false;
        let spawnInterval;

        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        startBtn.addEventListener('click', startGame);

        function startGame() {
            if (gameActive) return;
            gameActive = true;
            startBtn.style.display = 'none';
            document.body.style.cursor = 'none'; // Hide default cursor

            spawnInterval = setInterval(spawnTarget, 1000);

            // Game duration 150s
            let timeLeft = 150;

            // Create or update timer display
            let timerDisplay = document.getElementById('gameTimer');
            if (!timerDisplay) {
                timerDisplay = document.createElement('div');
                timerDisplay.id = 'gameTimer';
                timerDisplay.className = 'game-timer';
                document.body.appendChild(timerDisplay);
            }
            timerDisplay.style.display = 'block';
            timerDisplay.innerText = `Temps: ${timeLeft}s`;

            const timerInterval = setInterval(() => {
                timeLeft--;
                timerDisplay.innerText = `Temps: ${timeLeft}s`;
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    endGame();
                }
            }, 1000);

            // Store interval to clear it later if needed
            window.laserTimerInterval = timerInterval;
        }

        function createExplosion(x, y) {
            const explosion = document.createElement('div');
            explosion.classList.add('explosion');
            explosion.style.left = `${x - 15}px`; // Adjust for explosion size
            explosion.style.top = `${y - 15}px`;
            laserContainer.appendChild(explosion);
            setTimeout(() => explosion.remove(), 300);
        }

        function updateScore() {
            // Assuming there's a score display element for the laser game
            // For now, we'll just rely on ScoreManager.addScore
            // If a dedicated element is needed, it should be defined here.
        }
        function spawnTarget() {
            if (!gameActive) return;

            const target = document.createElement('div');
            target.classList.add('laser-target');

            const types = [
                { class: 't-virus', icon: '🦠', points: 50 },
                { class: 't-gafam', icon: '🏢', points: 30 },
                { class: 't-obso', icon: '🗑️', points: 20 }
            ];

            const type = types[Math.floor(Math.random() * types.length)];
            target.classList.add(type.class);
            target.innerText = type.icon;
            target.dataset.points = type.points;

            // Random position
            const x = Math.random() * (laserContainer.offsetWidth - 50);
            const y = Math.random() * (laserContainer.offsetHeight - 50);

            target.style.left = x + 'px';
            target.style.top = y + 'px';

            target.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent container click
                createExplosion(e.clientX, e.clientY);
                target.remove();
                const points = parseInt(target.dataset.points);
                ScoreManager.addScore(points);
                updateScore();
            });

            laserContainer.appendChild(target);

            // Despawn after 3s
            setTimeout(() => {
                if (target.parentNode) {
                    target.style.opacity = '0';
                    setTimeout(() => target.remove(), 500);
                }
            }, 3000);
        }

        function shootTarget(target) {
            if (!gameActive) return;

            const points = parseInt(target.dataset.points);
            ScoreManager.addScore(points);

            // Explosion effect
            target.style.transform = 'scale(1.5)';
            target.style.opacity = '0';
            target.innerText = '💥';

            setTimeout(() => target.remove(), 200);
        }

        function endGame() {
            gameActive = false;
            clearInterval(spawnInterval);
            if (window.laserTimerInterval) clearInterval(window.laserTimerInterval);

            const timerDisplay = document.getElementById('gameTimer');
            if (timerDisplay) timerDisplay.style.display = 'none';

            document.body.style.cursor = 'default';
            startBtn.style.display = 'block';
            startBtn.innerText = 'Rejouer';

            // Clear remaining targets
            document.querySelectorAll('.laser-target').forEach(t => t.remove());

            alert(`Partie terminée ! Score final : ${ScoreManager.getScore()}`);
        }
    }

    // Snake Game Logic (Preserved & Connected to Score)
    const modal = document.getElementById('snakeModal');
    const trigger = document.getElementById('snakeTrigger');
    const closeBtn = document.getElementById('closeSnake');
    const canvas = document.getElementById('snakeCanvas');

    if (canvas && trigger) {
        const ctx = canvas.getContext('2d');
        const scoreElement = document.getElementById('score');
        const powerUpStatus = document.getElementById('powerUpStatus');

        const gridSize = 20;
        const tileCount = canvas.width / gridSize;

        let score = 0;
        let velocityX = 0;
        let velocityY = 0;
        let playerX = 10;
        let playerY = 10;
        let trail = [];
        let tail = 5;
        let appleX = 15;
        let appleY = 15;
        let gameInterval;
        let speed = 1000 / 15;

        let powerUps = [];
        let activeEffects = { slow: 0, double: 0, inverted: 0, invisible: 0, randomControls: 0 };

        // Modes de jeu sélectionnés par l'utilisateur
        let enabledModes = {
            invisible: false,
            inverted: false,
            randomControls: false
        };

        // Mapping des touches pour le mode aléatoire
        let keyMapping = { 37: 37, 38: 38, 39: 39, 40: 40 };

        // Compteurs pour les événements aléatoires
        let eventTimer = 0;
        let EVENT_CHECK_INTERVAL = 100; // Intervalle initial court (~6-7 secondes)

        // Éléments du menu
        const modeMenu = document.getElementById('snakeModeMenu');
        const gameContainer = document.getElementById('snakeGameContainer');
        const startGameBtn = document.getElementById('startSnakeGame');
        const closeMenuBtn = document.getElementById('closeSnakeMenu');
        const modeInvisibleCheckbox = document.getElementById('modeInvisible');
        const modeInvertedCheckbox = document.getElementById('modeInverted');
        const modeRandomControlsCheckbox = document.getElementById('modeRandomControls');

        trigger.addEventListener('click', () => {
            modal.classList.add('active');
            modeMenu.style.display = 'block';
            gameContainer.style.display = 'none';
        });

        startGameBtn.addEventListener('click', () => {
            enabledModes.invisible = modeInvisibleCheckbox.checked;
            enabledModes.inverted = modeInvertedCheckbox.checked;
            enabledModes.randomControls = modeRandomControlsCheckbox ? modeRandomControlsCheckbox.checked : false;

            modeMenu.style.display = 'none';
            gameContainer.style.display = 'flex';

            resetGame();
            startGameLoop();
        });

        closeMenuBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            modeMenu.style.display = 'block';
            gameContainer.style.display = 'none';
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            clearInterval(gameInterval);
            modeMenu.style.display = 'block';
            gameContainer.style.display = 'none';
        });

        document.addEventListener('keydown', keyPush);

        function startGameLoop() {
            clearInterval(gameInterval);
            let currentSpeed = activeEffects.slow > 0 ? speed * 2 : speed;
            gameInterval = setInterval(game, currentSpeed);
        }

        function spawnPowerUp() {
            if (Math.random() < 0.05 && powerUps.length < 1) {
                powerUps.push({
                    x: Math.floor(Math.random() * tileCount),
                    y: Math.floor(Math.random() * tileCount),
                    type: Math.random() < 0.5 ? 'slow' : 'double',
                    timer: 150 // Reduced from 300
                });
            }
        }

        function shuffleControls() {
            const keys = [37, 38, 39, 40];
            const shuffled = [...keys].sort(() => Math.random() - 0.5);
            keyMapping = {
                37: shuffled[0],
                38: shuffled[1],
                39: shuffled[2],
                40: shuffled[3]
            };
        }

        function triggerRandomEvent() {
            const availableModes = [];
            if (enabledModes.inverted) availableModes.push('inverted');
            if (enabledModes.invisible) availableModes.push('invisible');
            if (enabledModes.randomControls) availableModes.push('randomControls');

            if (availableModes.length === 0) return;

            const randomMode = availableModes[Math.floor(Math.random() * availableModes.length)];

            if (randomMode === 'inverted') {
                activeEffects.inverted = 200; // ~13s
            } else if (randomMode === 'invisible') {
                activeEffects.invisible = 23; // ~1.5s
            } else if (randomMode === 'randomControls') {
                activeEffects.randomControls = 200; // ~13s
                shuffleControls();
            }
        }

        function game() {
            playerX += velocityX;
            playerY += velocityY;

            if (playerX < 0) playerX = tileCount - 1;
            if (playerX > tileCount - 1) playerX = 0;
            if (playerY < 0) playerY = tileCount - 1;
            if (playerY > tileCount - 1) playerY = 0;

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Dessiner le snake (invisible si effet actif)
            if (activeEffects.invisible <= 0) {
                ctx.fillStyle = '#22c55e';
                for (let i = 0; i < trail.length; i++) {
                    ctx.fillRect(trail[i].x * gridSize, trail[i].y * gridSize, gridSize - 2, gridSize - 2);
                    if (trail[i].x === playerX && trail[i].y === playerY && (velocityX !== 0 || velocityY !== 0)) {
                        tail = 5;
                        score = 0;
                        scoreElement.innerText = score;
                        activeEffects = { slow: 0, double: 0, inverted: 0, invisible: 0, randomControls: 0 };
                        keyMapping = { 37: 37, 38: 38, 39: 39, 40: 40 };
                        updatePowerUpUI();
                        startGameLoop();
                    }
                }
            } else {
                // Snake TOTALEMENT invisible mais on vérifie quand même les collisions
                for (let i = 0; i < trail.length; i++) {
                    if (trail[i].x === playerX && trail[i].y === playerY && (velocityX !== 0 || velocityY !== 0)) {
                        tail = 5;
                        score = 0;
                        scoreElement.innerText = score;
                        activeEffects = { slow: 0, double: 0, inverted: 0, invisible: 0, randomControls: 0 };
                        keyMapping = { 37: 37, 38: 38, 39: 39, 40: 40 };
                        updatePowerUpUI();
                        startGameLoop();
                    }
                }
                // Pas de dessin du tout pendant l'invisibilité
            }

            trail.push({ x: playerX, y: playerY });
            while (trail.length > tail) {
                trail.shift();
            }

            if (appleX === playerX && appleY === playerY) {
                tail++;
                let points = activeEffects.double > 0 ? 20 : 10;
                score += points;
                ScoreManager.addScore(points);
                scoreElement.innerText = score;
                appleX = Math.floor(Math.random() * tileCount);
                appleY = Math.floor(Math.random() * tileCount);
            }
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(appleX * gridSize, appleY * gridSize, gridSize - 2, gridSize - 2);

            spawnPowerUp();

            for (let i = powerUps.length - 1; i >= 0; i--) {
                let p = powerUps[i];
                p.timer--;
                ctx.fillStyle = p.type === 'slow' ? '#3b82f6' : '#eab308';
                ctx.fillRect(p.x * gridSize, p.y * gridSize, gridSize - 2, gridSize - 2);

                if (p.x === playerX && p.y === playerY) {
                    activatePowerUp(p.type);
                    powerUps.splice(i, 1);
                    continue;
                }
                if (p.timer <= 0) powerUps.splice(i, 1);
            }

            // Gérer les effets actifs
            if (activeEffects.slow > 0) {
                activeEffects.slow--;
                if (activeEffects.slow === 0) startGameLoop();
            }
            if (activeEffects.double > 0) activeEffects.double--;
            if (activeEffects.inverted > 0) activeEffects.inverted--;
            if (activeEffects.invisible > 0) activeEffects.invisible--;
            if (activeEffects.randomControls > 0) {
                activeEffects.randomControls--;
                if (activeEffects.randomControls === 0) {
                    keyMapping = { 37: 37, 38: 38, 39: 39, 40: 40 }; // Reset mapping
                }
            }

            // Événements aléatoires - plus fréquents
            eventTimer++;

            // Vérifier s'il y a des modes activés
            const hasEnabledModes = enabledModes.inverted || enabledModes.invisible || enabledModes.randomControls;

            if (hasEnabledModes && eventTimer >= EVENT_CHECK_INTERVAL) {
                // Déclencher un événement
                triggerRandomEvent();

                // Réinitialiser avec un intervalle aléatoire entre 5 et 20 secondes
                // 5 secondes = 75 frames, 20 secondes = 300 frames
                EVENT_CHECK_INTERVAL = Math.floor(Math.random() * 225) + 75;
                eventTimer = 0;
            }

            updatePowerUpUI();
        }

        function activatePowerUp(type) {
            if (type === 'slow') {
                activeEffects.slow = 100; // Reduced from 150
                startGameLoop();
            } else if (type === 'double') {
                activeEffects.double = 100; // Reduced from 150
            }
        }

        function updatePowerUpUI() {
            powerUpStatus.innerHTML = '';
            if (activeEffects.slow > 0) powerUpStatus.innerHTML += `<span class="active-powerup p-slow">SLOW</span>`;
            if (activeEffects.double > 0) powerUpStatus.innerHTML += `<span class="active-powerup p-double">2X</span>`;
            if (activeEffects.inverted > 0) powerUpStatus.innerHTML += `<span class="active-powerup p-inverted">⇄ INVERSÉ</span>`;
            if (activeEffects.invisible > 0) powerUpStatus.innerHTML += `<span class="active-powerup p-invisible">👻 INVISIBLE</span>`;
            if (activeEffects.randomControls > 0) powerUpStatus.innerHTML += `<span class="active-powerup p-random">🎲 ALÉATOIRE</span>`;
        }

        function keyPush(evt) {
            if (!modal.classList.contains('active')) return;

            let key = evt.keyCode;

            // Apply random mapping if active
            if (activeEffects.randomControls > 0) {
                if (keyMapping[key]) key = keyMapping[key];
            }

            // Inverser les contrôles si l'effet est actif
            const inverted = activeEffects.inverted > 0;

            switch (key) {
                case 37: // Gauche
                    if (inverted) {
                        if (velocityX !== -1) { velocityX = 1; velocityY = 0; }
                    } else {
                        if (velocityX !== 1) { velocityX = -1; velocityY = 0; }
                    }
                    break;
                case 38: // Haut
                    if (inverted) {
                        if (velocityY !== -1) { velocityX = 0; velocityY = 1; }
                    } else {
                        if (velocityY !== 1) { velocityX = 0; velocityY = -1; }
                    }
                    break;
                case 39: // Droite
                    if (inverted) {
                        if (velocityX !== 1) { velocityX = -1; velocityY = 0; }
                    } else {
                        if (velocityX !== -1) { velocityX = 1; velocityY = 0; }
                    }
                    break;
                case 40: // Bas
                    if (inverted) {
                        if (velocityY !== 1) { velocityX = 0; velocityY = -1; }
                    } else {
                        if (velocityY !== -1) { velocityX = 0; velocityY = 1; }
                    }
                    break;
            }
        }

        function resetGame() {
            playerX = 10; playerY = 10; velocityX = 0; velocityY = 0;
            tail = 5; score = 0; trail = []; powerUps = [];
            activeEffects = { slow: 0, double: 0, inverted: 0, invisible: 0, randomControls: 0 };
            keyMapping = { 37: 37, 38: 38, 39: 39, 40: 40 };
            eventTimer = 0;
            scoreElement.innerText = score;
            updatePowerUpUI();
            appleX = Math.floor(Math.random() * tileCount);
            appleY = Math.floor(Math.random() * tileCount);
        }
    }
});

// RPG Game Logic
const rpgContainer = document.getElementById('rpgContainer');
if (rpgContainer) {
    const startBtn = document.getElementById('startRpg');
    const rpgIntro = document.getElementById('rpgIntro');
    const rpgGame = document.getElementById('rpgGame');
    const rpgCanvas = document.getElementById('rpgCanvas');
    const quizModal = document.getElementById('quizModal');
    const quizQuestion = document.getElementById('quizQuestion');
    const quizOptions = document.getElementById('quizOptions');
    const closeQuiz = document.getElementById('closeQuiz');

    const MAP_SIZE = 40; // Carte beaucoup plus grande
    const VIEWPORT_SIZE = 11; // Taille de la vue visible (impair pour centrer le joueur)
    let playerPos = { x: 5, y: 5 }; // Position du joueur dans le village
    let cameraOffset = { x: 0, y: 0 }; // Offset de la caméra
    let gameMap = [];
    let quizPanels = [];
    let answeredPanels = new Set();
    let caveFound = false; // Pour l'easter egg

    // NIRD Quiz Questions
    const quizData = [
        {
            question: "Que signifie NIRD ?",
            options: [
                "Numérique Inclusif, Responsable et Durable",
                "Nouveau Internet Rapide et Dynamique",
                "Numérique Intelligent et Révolutionnaire",
                "Nouvelles Innovations Réseaux Digitaux"
            ],
            correct: 0
        },
        {
            question: "Quel est l'objectif principal de la démarche NIRD ?",
            options: [
                "Vendre plus d'ordinateurs",
                "Accompagner vers une transition numérique vertueuse",
                "Créer des jeux vidéo",
                "Remplacer tous les professeurs"
            ],
            correct: 1
        },
        {
            question: "Pourquoi utiliser des logiciels libres comme Linux ?",
            options: [
                "C'est gratuit seulement",
                "Pour lutter contre l'obsolescence programmée",
                "Parce que c'est à la mode",
                "Pour jouer à plus de jeux"
            ],
            correct: 1
        },
        {
            question: "Quel pilier de NIRD concerne la protection des données ?",
            options: [
                "Inclusif",
                "Durable",
                "Responsable",
                "Écologique"
            ],
            correct: 2
        },
        {
            question: "Que favorise l'utilisation de matériel durable ?",
            options: [
                "L'économie circulaire",
                "La pollution",
                "L'obsolescence rapide",
                "Les déchets électroniques"
            ],
            correct: 0
        }
    ];

    startBtn.addEventListener('click', startRPG);
    closeQuiz.addEventListener('click', () => {
        quizModal.classList.remove('active');
    });

    document.addEventListener('keydown', handleMovement);

    function startRPG() {
        rpgIntro.style.display = 'none';
        rpgGame.style.display = 'flex';
        initializeGame();
    }

    function initializeGame() {
        // Create large game map
        gameMap = [];
        quizPanels = [];

        for (let y = 0; y < MAP_SIZE; y++) {
            gameMap[y] = [];
            for (let x = 0; x < MAP_SIZE; x++) {
                let tile = {
                    type: 'grass',
                    content: null,
                    walkable: true  // Par défaut traversable
                };

                // Village zone (centre, en bas à gauche)
                if (x >= 2 && x <= 12 && y >= 2 && y <= 12) {
                    tile.type = 'village';

                    // Bâtiments du village
                    if ((x === 4 && y === 4) || (x === 5 && y === 4)) {
                        tile.content = 'building';
                        tile.walkable = false;
                    } else if ((x === 8 && y === 4) || (x === 9 && y === 4)) {
                        tile.content = 'building';
                        tile.walkable = false;
                    } else if ((x === 4 && y === 8) || (x === 5 && y === 8)) {
                        tile.content = 'building';
                        tile.walkable = false;
                    } else if ((x === 8 && y === 8) || (x === 9 && y === 8)) {
                        tile.content = 'building';
                        tile.walkable = false;
                    } else if (x === 6 && y === 6) {
                        tile.content = 'fountain';
                        tile.walkable = false;
                    } else if ((x === 10 && y === 10) || (x === 11 && y === 10)) {
                        tile.content = 'building';
                        tile.walkable = false;
                    }
                }

                // Forest zone (gauche et haut) - Moins d'arbres
                if ((x < 15 && y > 15 && y < 35) || (y < 15 && x > 15 && x < 25)) {
                    tile.type = 'forest';
                    if (Math.random() < 0.12) {  // Réduit de 0.35 à 0.12
                        tile.content = 'tree';
                        tile.walkable = false;  // Non-traversable
                    }
                }

                // Mountain zone (droite et bas) - Moins de rochers
                if ((x > 25 && y > 5 && y < 35) || (y > 25 && x > 5 && x < 35)) {
                    tile.type = 'mountain';
                    if (Math.random() < 0.10) {  // Réduit de 0.25 à 0.10
                        tile.content = 'rock';
                        tile.walkable = false;  // Non-traversable
                    }
                }

                // Grotte secrète (easter egg) - cachée dans les montagnes
                if (x === 35 && y === 35) {
                    tile.content = 'cave';
                    tile.type = 'cave';
                    tile.walkable = true;  // On peut marcher dessus pour interagir
                }

                gameMap[y][x] = tile;
            }
        }

        // Place quiz panels dans différentes zones
        const panelPositions = [
            { x: 6, y: 10 }, // Village
            { x: 10, y: 20 }, // Forêt
            { x: 30, y: 15 }, // Montagne
            { x: 20, y: 30 }, // Montagne
            { x: 15, y: 8 }, // Entre village et forêt
            { x: 25, y: 25 }, // Montagne
            { x: 8, y: 25 }, // Forêt
            { x: 20, y: 10 } // Plaine
        ];

        panelPositions.forEach((pos, index) => {
            if (gameMap[pos.y] && gameMap[pos.y][pos.x]) {
                gameMap[pos.y][pos.x].content = 'panel';
                gameMap[pos.y][pos.x].walkable = true;  // On peut marcher dessus
                quizPanels.push({ ...pos, quizIndex: index % quizData.length });
            }
        });

        updateCamera();
        renderGame();
    }

    function updateCamera() {
        // Centre la caméra sur le joueur
        cameraOffset.x = Math.max(0, Math.min(playerPos.x - Math.floor(VIEWPORT_SIZE / 2), MAP_SIZE - VIEWPORT_SIZE));
        cameraOffset.y = Math.max(0, Math.min(playerPos.y - Math.floor(VIEWPORT_SIZE / 2), MAP_SIZE - VIEWPORT_SIZE));
    }

    function renderGame() {
        rpgCanvas.innerHTML = '';
        rpgCanvas.style.gridTemplateColumns = `repeat(${VIEWPORT_SIZE}, 50px)`;

        for (let vy = 0; vy < VIEWPORT_SIZE; vy++) {
            for (let vx = 0; vx < VIEWPORT_SIZE; vx++) {
                const x = vx + cameraOffset.x;
                const y = vy + cameraOffset.y;

                if (y >= MAP_SIZE || x >= MAP_SIZE) continue;

                const tile = document.createElement('div');
                tile.className = 'rpg-tile';
                tile.classList.add(gameMap[y][x].type);

                // Add player
                if (x === playerPos.x && y === playerPos.y) {
                    tile.classList.add('player');
                    const character = document.createElement('div');
                    character.className = 'rpg-character';
                    character.innerHTML = '&nbsp;';  // Pour que les pseudo-éléments fonctionnent
                    tile.appendChild(character);
                }

                // Add content (buildings, trees, rocks, panels, cave)
                if (gameMap[y][x].content) {
                    const content = document.createElement('div');
                    const contentType = gameMap[y][x].content;

                    if (contentType === 'tree') {
                        content.className = 'rpg-tree';
                    } else if (contentType === 'rock') {
                        content.className = 'rpg-rock';
                    } else if (contentType === 'panel') {
                        content.className = 'rpg-panel';
                    } else if (contentType === 'building') {
                        content.className = 'rpg-building';
                    } else if (contentType === 'fountain') {
                        content.className = 'rpg-fountain';
                    } else if (contentType === 'cave') {
                        content.className = 'rpg-cave';
                    }

                    // Ajouter un espace pour que les pseudo-éléments CSS fonctionnent
                    content.innerHTML = '&nbsp;';
                    tile.appendChild(content);
                }

                rpgCanvas.appendChild(tile);
            }
        }
    }

    function handleMovement(e) {
        if (rpgGame.style.display !== 'flex') return;
        if (quizModal.classList.contains('active')) return;

        let newX = playerPos.x;
        let newY = playerPos.y;

        switch (e.key) {
            case 'ArrowLeft':
                newX--;
                break;
            case 'ArrowRight':
                newX++;
                break;
            case 'ArrowUp':
                newY--;
                break;
            case 'ArrowDown':
                newY++;
                break;
            case ' ':
                checkForInteraction();
                return;
            default:
                return;
        }

        e.preventDefault();

        // Check boundaries and walkability
        if (newX >= 0 && newX < MAP_SIZE && newY >= 0 && newY < MAP_SIZE) {
            // Vérifier si la tuile est traversable
            if (gameMap[newY][newX].walkable !== false) {
                playerPos.x = newX;
                playerPos.y = newY;
                updateCamera();
                renderGame();
            }
        }
    }

    function checkForInteraction() {
        // Check adjacent tiles for panels or cave
        const adjacent = [
            { x: playerPos.x, y: playerPos.y },
            { x: playerPos.x - 1, y: playerPos.y },
            { x: playerPos.x + 1, y: playerPos.y },
            { x: playerPos.x, y: playerPos.y - 1 },
            { x: playerPos.x, y: playerPos.y + 1 }
        ];

        for (let pos of adjacent) {
            if (pos.x >= 0 && pos.x < MAP_SIZE && pos.y >= 0 && pos.y < MAP_SIZE) {
                // Check for cave (easter egg)
                if (gameMap[pos.y][pos.x].content === 'cave' && !caveFound) {
                    caveFound = true;
                    ScoreManager.addScore(1000);
                    alert('🎉 Easter Egg trouvé ! Vous avez découvert la grotte secrète ! +1000 points !');
                    return;
                }

                // Check for quiz panel
                const panel = quizPanels.find(p => p.x === pos.x && p.y === pos.y);
                if (panel) {
                    const panelKey = `${pos.x},${pos.y}`;
                    if (!answeredPanels.has(panelKey)) {
                        showQuiz(panel.quizIndex, panelKey);
                    } else {
                        alert('Vous avez déjà répondu à ce panneau !');
                    }
                    return;
                }
            }
        }
    }

    function showQuiz(quizIndex, panelKey) {
        const quiz = quizData[quizIndex];
        quizQuestion.textContent = quiz.question;
        quizOptions.innerHTML = '';

        quiz.options.forEach((option, index) => {
            const optionBtn = document.createElement('div');
            optionBtn.className = 'quiz-option';
            optionBtn.textContent = option;
            optionBtn.addEventListener('click', () => {
                checkAnswer(index, quiz.correct, optionBtn, panelKey);
            });
            quizOptions.appendChild(optionBtn);
        });

        quizModal.classList.add('active');
    }

    function checkAnswer(selected, correct, optionElement, panelKey) {
        const allOptions = quizOptions.querySelectorAll('.quiz-option');
        allOptions.forEach(opt => opt.style.pointerEvents = 'none');

        if (selected === correct) {
            optionElement.classList.add('correct');
            ScoreManager.addScore(50);
            answeredPanels.add(panelKey);

            setTimeout(() => {
                quizModal.classList.remove('active');
                alert('Bonne réponse ! +50 points');
            }, 1500);
        } else {
            optionElement.classList.add('incorrect');
            allOptions[correct].classList.add('correct');

            setTimeout(() => {
                quizModal.classList.remove('active');
                alert('Mauvaise réponse ! La bonne réponse était : ' + quizData[quizIndex].options[correct]);
            }, 2000);
        }
    }
}


// Contact Form Logic
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const btn = contactForm.querySelector('button');
        const originalText = btn.innerText;

        // Loading state
        btn.innerText = 'Envoi en cours...';
        btn.disabled = true;
        btn.style.opacity = '0.7';

        // Simulate sending
        setTimeout(() => {
            btn.innerText = 'Message envoyé ! ✅';
            btn.style.backgroundColor = '#22c55e';

            // Reset form
            contactForm.reset();

            // Show success feedback
            const feedback = document.createElement('div');
            feedback.style.position = 'fixed';
            feedback.style.top = '20px';
            feedback.style.left = '50%';
            feedback.style.transform = 'translateX(-50%)';
            feedback.style.backgroundColor = '#22c55e';
            feedback.style.color = 'white';
            feedback.style.padding = '1rem 2rem';
            feedback.style.borderRadius = '30px';
            feedback.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
            feedback.style.zIndex = '1000';
            feedback.style.animation = 'popInCenter 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            feedback.innerText = 'Votre message a bien été reçu !';

            document.body.appendChild(feedback);

            setTimeout(() => {
                feedback.style.opacity = '0';
                feedback.style.transition = 'opacity 0.5s';
                setTimeout(() => feedback.remove(), 500);

                // Reset button
                btn.innerText = originalText;
                btn.disabled = false;
                btn.style.opacity = '1';
                btn.style.backgroundColor = '';
            }, 3000);

        }, 1500);
    });
}
