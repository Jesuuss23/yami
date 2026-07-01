// ==================== JUEGO 1: ROMPECABEZAS DESLIZABLE ====================
function iniciarPuzzle(container) {
    const grid = container.querySelector('#puzzle-grid');
    const shuffleBtn = container.querySelector('#shuffle-puzzle-btn');
    const message = container.querySelector('#puzzle-message');
    const IMAGE_URL = 'assets/imagenes/nuestra-foto.jpg';
    const SIZE = 3;
    let pieces = [...Array(SIZE * SIZE).keys()]; // 0..8, el 8 es vacío
    let emptyIndex = 8;

    function isSolvable(arr) {
        let inversions = 0;
        for (let i = 0; i < arr.length - 1; i++) {
            for (let j = i + 1; j < arr.length; j++) {
                if (arr[i] !== 8 && arr[j] !== 8 && arr[i] > arr[j]) inversions++;
            }
        }
        return inversions % 2 === 0;
    }

    function shuffle() {
        do {
            for (let i = pieces.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
            }
        } while (!isSolvable(pieces));
        emptyIndex = pieces.indexOf(8);
        render();
        message.classList.add('hidden');
    }

    function render() {
        grid.innerHTML = '';
        pieces.forEach((piece, index) => {
            const div = document.createElement('div');
            div.className = 'puzzle-piece' + (piece === 8 ? ' empty-piece' : '');
            if (piece !== 8) {
                const row = Math.floor(piece / SIZE);
                const col = piece % SIZE;
                div.style.backgroundImage = `url('${IMAGE_URL}')`;
                div.style.backgroundPosition = `-${col * 80}px -${row * 80}px`;
                div.addEventListener('click', () => movePiece(index));
            }
            grid.appendChild(div);
        });
    }

    function movePiece(index) {
        const row = Math.floor(index / SIZE);
        const col = index % SIZE;
        const emptyRow = Math.floor(emptyIndex / SIZE);
        const emptyCol = emptyIndex % SIZE;
        if ((Math.abs(row - emptyRow) + Math.abs(col - emptyCol)) === 1) {
            [pieces[index], pieces[emptyIndex]] = [pieces[emptyIndex], pieces[index]];
            emptyIndex = index;
            render();
            checkWin();
        }
    }

    function checkWin() {
        if (pieces.every((val, idx) => val === idx)) {
            message.classList.remove('hidden');
        }
    }

    shuffleBtn.addEventListener('click', shuffle);
    shuffle();
}

// ==================== JUEGO 2: MEMORIA DE PREGUNTAS ====================
function iniciarMemoria(container) {
    const grid = container.querySelector('#memory-grid');
    const message = container.querySelector('#memory-message');
    const pairs = [
        { pregunta: '¿Nuestra primera cita?', respuesta: 'Escaleras' },
        { pregunta: '¿Mi comida favorita?', respuesta: 'Tu boca' },
        { pregunta: '¿Película que vimos juntos?', respuesta: 'Destino final' },
        { pregunta: '¿Canción nuestra?', respuesta: 'Ultima vez' },
        { pregunta: '¿Mi apodo para ti?', respuesta: 'bb' },
        { pregunta: '¿Día especial?', respuesta: 'Todos los días ' }
    ];
    let cards = [];
    let flipped = [];
    let lock = false;

    function buildCards() {
        cards = [];
        pairs.forEach((pair, id) => {
            cards.push({ id, texto: pair.pregunta, tipo: 'pregunta' });
            cards.push({ id, texto: pair.respuesta, tipo: 'respuesta' });
        });
        cards.sort(() => Math.random() - 0.5);
    }

    function render() {
        grid.innerHTML = '';
        cards.forEach((card, index) => {
            const div = document.createElement('div');
            div.className = 'memory-card';
            div.dataset.index = index;
            div.addEventListener('click', () => flipCard(index, div));
            grid.appendChild(div);
        });
    }

    function flipCard(index, element) {
        if (lock || element.classList.contains('flipped') || element.classList.contains('matched')) return;
        element.classList.add('flipped');
        element.textContent = cards[index].texto;
        flipped.push({ index, element, card: cards[index] });

        if (flipped.length === 2) {
            lock = true;
            const [first, second] = flipped;
            if (first.card.id === second.card.id && first.card.tipo !== second.card.tipo) {
                first.element.classList.add('matched');
                second.element.classList.add('matched');
                flipped = [];
                lock = false;
                if (document.querySelectorAll('.memory-card.matched').length === cards.length) {
                    message.classList.remove('hidden');
                    launchConfettiMemory();
                }
            } else {
                setTimeout(() => {
                    first.element.classList.remove('flipped');
                    first.element.textContent = '';
                    second.element.classList.remove('flipped');
                    second.element.textContent = '';
                    flipped = [];
                    lock = false;
                }, 1000);
            }
        }
    }

    function launchConfettiMemory() {
        const colors = ['#E8D0D5','#8FBC8F','#7CB9A8','#C9A96E','#f9e4d0'];
        for (let i = 0; i < 80; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 4000);
        }
    }

    buildCards();
    render();
}

// ==================== JUEGO 3: ATRAPA NUESTRO AMOR (CANVAS) ====================
function iniciarArcade(container) {
    const canvas = container.querySelector('#arcade-canvas');
    const ctx = canvas.getContext('2d');
    const scoreSpan = container.querySelector('#score-display');
    const livesSpan = container.querySelector('#lives-display');
    const message = container.querySelector('#arcade-message');
    const restartBtn = container.querySelector('#restart-arcade-btn');

    let player = { x: canvas.width / 2 - 25, y: canvas.height - 70, width: 50, height: 50 };
    let objects = [];
    let score = 0;
    let lives = 3;
    let gameOver = false;
    let animationId;

    const goodItems = ['⭐', '❤️', '🥟'];
    const badItems = ['⏰', '🌧️'];
    const goodPoints = 10;
    const badPenalty = -10;

    function spawnObject() {
        const isGood = Math.random() < 0.7;
        const type = isGood ? goodItems[Math.floor(Math.random() * goodItems.length)] : badItems[Math.floor(Math.random() * badItems.length)];
        objects.push({
            x: Math.random() * (canvas.width - 30),
            y: -30,
            radius: 18,
            type,
            speed: 1.5 + Math.random() * 2.5,
            isGood
        });
    }

    function update() {
        if (gameOver) return;
        objects.forEach(obj => obj.y += obj.speed);
        objects = objects.filter(obj => obj.y < canvas.height + 30);

        // Colisiones
        for (let i = objects.length - 1; i >= 0; i--) {
            const obj = objects[i];
            const dx = (obj.x + obj.radius) - (player.x + player.width / 2);
            const dy = (obj.y + obj.radius) - (player.y + player.height / 2);
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < obj.radius + player.width / 2) {
                if (obj.isGood) {
                    score += goodPoints;
                } else {
                    score = Math.max(0, score + badPenalty);
                    lives--;
                }
                objects.splice(i, 1);
                if (score >= 100) {
                    gameOver = true;
                    message.classList.remove('hidden');
                    restartBtn.classList.remove('hidden');
                }
                if (lives <= 0) {
                    gameOver = true;
                    lives = 0;
                    message.textContent = '💔 Inténtalo de nuevo, mi amor...';
                    message.classList.remove('hidden');
                    restartBtn.classList.remove('hidden');
                }
            }
        }

        scoreSpan.textContent = '⭐ Puntos: ' + score;
        livesSpan.textContent = '❤️ Vidas: ' + lives;
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Jugador
        ctx.font = '40px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👧', player.x + player.width / 2, player.y + player.height / 2 + 15);
        // Objetos
        objects.forEach(obj => {
            ctx.font = '30px sans-serif';
            ctx.fillText(obj.type, obj.x + obj.radius, obj.y + obj.radius + 10);
        });
        if (gameOver) {
            ctx.font = 'bold 24px "Playfair Display", serif';
            ctx.fillStyle = '#7CB9A8';
            ctx.fillText(score >= 100 ? '¡Victoria!' : 'Fin del juego', canvas.width / 2, canvas.height / 2);
        }
    }

    function gameLoop() {
        update();
        draw();
        animationId = requestAnimationFrame(gameLoop);
    }

    function resetGame() {
        score = 0;
        lives = 3;
        objects = [];
        gameOver = false;
        message.classList.add('hidden');
        restartBtn.classList.add('hidden');
        message.textContent = '¡Eres una campeona, desde la primera vez te ganaste mi corazón';
        scoreSpan.textContent = '⭐ Puntos: 0';
        livesSpan.textContent = '❤️ Vidas: 3';
    }

    // Controles táctiles
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const touchX = e.touches[0].clientX - rect.left;
        player.x = Math.max(0, Math.min(canvas.width - player.width, touchX - player.width / 2));
    });
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const touchX = e.touches[0].clientX - rect.left;
        player.x = Math.max(0, Math.min(canvas.width - player.width, touchX - player.width / 2));
    });

    // Controles teclado
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') player.x = Math.max(0, player.x - 20);
        if (e.key === 'ArrowRight') player.x = Math.min(canvas.width - player.width, player.x + 20);
    });

    restartBtn.addEventListener('click', () => {
        resetGame();
    });

    // Generar objetos periódicamente
    setInterval(() => {
        if (!gameOver) spawnObject();
    }, 1200);

    gameLoop();
}

// ==================== INICIALIZACIÓN GLOBAL ====================
export function initGames() {
    iniciarPuzzle(document.getElementById('puzzle-container'));
    iniciarMemoria(document.getElementById('memory-container'));
    iniciarArcade(document.getElementById('arcade-container'));
}