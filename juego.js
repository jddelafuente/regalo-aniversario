// --- CONFIGURACIÓN DEL JUEGO (Igual que en Python) ---
const ANCHO_PANTALLA = 600;
const ALTO_PANTALLA = 600;

const MAX_VELOCIDAD_CORAZON = 70;
const MAX_VELOCIDAD_ENEMIGO = 60;
const PUNTOS_PARA_ACELERAR = 2;
const PUNTUACION_PREMIO = 100; // DÍA FINAL: Puntuación para el premio

// Colores
const COLOR_FONDO = "#FFF9FA"; // Usamos el color base del HTML/CSS
const COLOR_TEXTO = "#333";
const COLOR_GAMEOVER = "#D68A9A";
const COLOR_TITULO_PREMIO = "#5C3A47";

// --- REFERENCIAS A ELEMENTOS DEL DOM ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const prizeScreen = document.getElementById('prize-screen');

const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const menuButton = document.getElementById('menuButton');
const prizeRestartButton = document.getElementById('prizeRestartButton');
const prizeMenuButton = document.getElementById('prizeMenuButton');

const highScoreDisplay = document.getElementById('high-score-display');
const finalScoreDisplay = document.getElementById('final-score-display');
const gameOverTitle = document.getElementById('game-over-title');

// --- VARIABLES DEL JUEGO (Inicializadas a 0 o false) ---
let score = 0;
let vidas = 3;
let velocidadCorazon = 8;
let velocidadEnemigo = 4;
let velocidadJugador = 8; // Velocidad del jugador para teclado/touch
let juegoActivo = false; // Controla si el juego está corriendo
let high_score = 0;

// Posiciones del jugador, corazón, enemigo
let jugador = { x: 0, y: 0, width: 60, height: 70 };
let corazon = { x: 0, y: 0, width: 60, height: 70 };
let enemigo = { x: 0, y: 0, width: 60, height: 70 };

// Cargar imágenes (como en Pygame, pero con JS)
const assets = {};
let assetsLoaded = 0;
const totalAssets = 5; // jugador, corazon, enemigo, vale, (futuro:fondo)

function loadImage(name, src) {
    assets[name] = new Image();
    assets[name].src = src;
    assets[name].onload = () => {
        assetsLoaded++;
        if (assetsLoaded === totalAssets) {
            // Cuando todas las imágenes están cargadas, podemos inicializar
            loadHighScore(); // Carga el high score cuando todo está listo
            if (highScoreDisplay) {
                highScoreDisplay.innerText = high_score; 
            }
            showScreen(startScreen); // Muestra la pantalla de inicio
        }
    };
    assets[name].onerror = () => {
        console.error(`Error loading image: ${src}`);
        // Puedes mostrar un error visible en la pantalla si quieres
    };
}

// Cargar todas las imágenes
loadImage('jugador', 'jugador.png');
loadImage('corazon', 'corazon.png');
loadImage('enemigo', 'enemigo.png');
loadImage('vale', 'vale.png');

// --- Carga y Guarda High Score (Usando localStorage) ---
// --- Carga y Guarda High Score (MEJORADO) ---

function loadHighScore() {
    // Intentamos leer la memoria del navegador
    let savedScore = localStorage.getItem('catcherHighScore');
    
    if (savedScore !== null) {
        high_score = parseInt(savedScore);
    } else {
        high_score = 0;
    }

    // ACTUALIZACIÓN VISUAL FORZADA
    if (highScoreDisplay) {
        highScoreDisplay.innerText = high_score;
    }
    
    console.log("Juego iniciado. Récord recuperado:", high_score);
}

function saveHighScore() {
    // Si la puntuación actual supera al récord
    if (score > high_score) {
        high_score = score;
        
        // 1. Guardamos en la memoria del navegador
        try {
            localStorage.setItem('catcherHighScore', high_score.toString());
        } catch (e) {
            console.warn("No se pudo guardar en local:", e);
        }
        
        // 2. ¡AQUÍ ESTÁ EL ARREGLO! 
        // Actualizamos el texto en la pantalla de inicio INMEDIATAMENTE
        if (highScoreDisplay) {
            highScoreDisplay.innerText = high_score;
        }
        
        console.log("¡Nuevo Récord Visual Actualizado!", high_score);
    }
}

// --- FUNCIONES DE DIBUJO ---
function drawPlayer() {
    ctx.drawImage(assets.jugador, jugador.x, jugador.y, jugador.width, jugador.height);
}

function drawCorazon() {
    ctx.drawImage(assets.corazon, corazon.x, corazon.y, corazon.width, corazon.height);
}

function drawEnemigo() {
    ctx.drawImage(assets.enemigo, enemigo.x, enemigo.y, enemigo.width, enemigo.height);
}

function drawText(text, x, y, color = COLOR_TEXTO, size = 20) {
    ctx.font = `${size}px Arial`; // Fuente y tamaño
    ctx.fillStyle = color;       // Color del texto
    ctx.fillText(text, x, y);    // Dibuja el texto
}

// --- LÓGICA DE COLISIONES (Básica: Rectángulo con Rectángulo) ---
function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// --- RESET DEL JUEGO ---
function resetGame() {
    score = 0;
    vidas = 3;
    velocidadCorazon = 8;
    velocidadEnemigo = 8;

    jugador.x = (ANCHO_PANTALLA - jugador.width) / 2;
    jugador.y = ALTO_PANTALLA - jugador.height - 30;

    corazon.x = Math.random() * (ANCHO_PANTALLA - corazon.width);
    corazon.y = -corazon.height;

    enemigo.x = Math.random() * (ANCHO_PANTALLA - enemigo.width);
    enemigo.y = -Math.random() * (ALTO_PANTALLA / 2) - enemigo.height; // Empieza más arriba

    finalScoreDisplay.innerText = score; // Asegurarse que el score final esté en 0
}

// --- CONTROL DE PANTALLAS ---
function showScreen(screenElement) {
    // Oculta todas las pantallas
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    prizeScreen.style.display = 'none';
    // Muestra la pantalla deseada
    screenElement.style.display = 'flex';
}

// --- BUCLE PRINCIPAL DEL JUEGO (animation frame) ---
function gameLoop() {
    if (!juegoActivo) return; // Si el juego no está activo, no hace nada

    // 1. Limpiar pantalla
    ctx.clearRect(0, 0, ANCHO_PANTALLA, ALTO_PANTALLA);
    ctx.fillStyle = COLOR_FONDO;
    ctx.fillRect(0, 0, ANCHO_PANTALLA, ALTO_PANTALLA);

    // 2. Mover elementos
    corazon.y += velocidadCorazon;
    enemigo.y += velocidadEnemigo;

    // 3. Chequear colisiones y límites

    // Corazón
    if (checkCollision(jugador, corazon)) {
        score += 1;
        corazon.x = Math.random() * (ANCHO_PANTALLA - corazon.width);
        corazon.y = -corazon.height;
        if (score % PUNTOS_PARA_ACELERAR === 0 && score > 0) {
            if (velocidadCorazon < MAX_VELOCIDAD_CORAZON) velocidadCorazon += 0.5;
            if (velocidadEnemigo < MAX_VELOCIDAD_ENEMIGO) velocidadEnemigo += 0.5;
        }
    
    } else if (corazon.y > ALTO_PANTALLA) {
        //vidas -= 1;
        corazon.x = Math.random() * (ANCHO_PANTALLA - corazon.width);
        corazon.y = -corazon.height;
    }

    // Enemigo
    if (checkCollision(jugador, enemigo)) {
        vidas -= 1;
        enemigo.x = Math.random() * (ANCHO_PANTALLA - enemigo.width);
        enemigo.y = -enemigo.height;
    } else if (enemigo.y > ALTO_PANTALLA) {
        enemigo.x = Math.random() * (ANCHO_PANTALLA - enemigo.width);
        enemigo.y = -enemigo.height;
    }

    // 4. Dibujar elementos
    drawPlayer();
    drawCorazon();
    drawEnemigo();

    // 5. Dibujar HUD (Puntuación y Vidas)
    drawText(`Puntuación: ${score}`, 10, 30, COLOR_TEXTO, 20);
    const vidasText = `Vidas: ${vidas}`;
    const vidasTextWidth = ctx.measureText(vidasText).width; // Mide el ancho del texto
    drawText(vidasText, ANCHO_PANTALLA - vidasTextWidth - 10, 30, COLOR_TEXTO, 20);

    // 6. Chequear Game Over
    if (vidas <= 0) {
        juegoActivo = false;
        saveHighScore(); // Guarda el high score al terminar
        finalScoreDisplay.innerText = score;

        if (score >= PUNTUACION_PREMIO) {
            showScreen(prizeScreen); // Muestra pantalla de premio
        } else {
            showScreen(gameOverScreen); // Muestra pantalla de Game Over normal
        }
        return; // Detiene el bucle
    }

    // Pedir el siguiente frame de animación
    requestAnimationFrame(gameLoop);
}

// --- CONTROLES (Teclado y Táctil/Mouse) ---
let isDragging = false;
let lastTouchX = 0;

// Teclado
document.addEventListener('keydown', (e) => {
    if (juegoActivo) {
        if (e.key === 'ArrowLeft' || e.key === 'a') {
            jugador.x -= velocidadJugador;
        } else if (e.key === 'ArrowRight' || e.key === 'd') {
            jugador.x += velocidadJugador;
        }
        // Limitar el jugador a los bordes de la pantalla
        jugador.x = Math.max(0, Math.min(jugador.x, ANCHO_PANTALLA - jugador.width));
    }
});

// Mouse/Touch (para iPads y pantallas táctiles)
canvas.addEventListener('mousedown', (e) => {
    if (juegoActivo) {
        isDragging = true;
        // Ajusta la posición del jugador al centro del toque/clic
        jugador.x = e.offsetX - jugador.width / 2;
        jugador.x = Math.max(0, Math.min(jugador.x, ANCHO_PANTALLA - jugador.width));
    }
});
canvas.addEventListener('mousemove', (e) => {
    if (juegoActivo && isDragging) {
        jugador.x = e.offsetX - jugador.width / 2;
        jugador.x = Math.max(0, Math.min(jugador.x, ANCHO_PANTALLA - jugador.width));
    }
});
canvas.addEventListener('mouseup', () => {
    isDragging = false;
});
canvas.addEventListener('mouseleave', () => { // Si el mouse sale del canvas
    isDragging = false;
});

// Eventos táctiles para móviles/iPad
canvas.addEventListener('touchstart', (e) => {
    if (juegoActivo && e.touches.length > 0) {
        isDragging = true;
        lastTouchX = e.touches[0].clientX;
        // Ajusta la posición del jugador al centro del toque
        const rect = canvas.getBoundingClientRect();
        jugador.x = (e.touches[0].clientX - rect.left) - jugador.width / 2;
        jugador.x = Math.max(0, Math.min(jugador.x, ANCHO_PANTALLA - jugador.width));
        e.preventDefault(); // Previene el scroll del iPad
    }
}, { passive: false }); // Usamos { passive: false } para que preventDefault funcione

canvas.addEventListener('touchmove', (e) => {
    if (juegoActivo && isDragging && e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        jugador.x = (e.touches[0].clientX - rect.left) - jugador.width / 2;
        jugador.x = Math.max(0, Math.min(jugador.x, ANCHO_PANTALLA - jugador.width));
        e.preventDefault(); // Previene el scroll del iPad
    }
}, { passive: false });

canvas.addEventListener('touchend', () => {
    isDragging = false;
});
canvas.addEventListener('touchcancel', () => { // Cuando un toque es interrumpido
    isDragging = false;
});

// --- EVENTOS DE BOTONES ---
startButton.addEventListener('click', () => {
    showScreen(canvas); // Muestra solo el canvas para el juego
    juegoActivo = true;
    resetGame();
    requestAnimationFrame(gameLoop); // Inicia el bucle del juego
});

restartButton.addEventListener('click', () => {
    showScreen(canvas);
    juegoActivo = true;
    resetGame();
    requestAnimationFrame(gameLoop);
});

menuButton.addEventListener('click', () => {
    window.location.href = "index.html"; // Volver al menú principal
});

prizeRestartButton.addEventListener('click', () => {
    showScreen(canvas);
    juegoActivo = true;
    resetGame();
    requestAnimationFrame(gameLoop);
});

prizeMenuButton.addEventListener('click', () => {
    window.location.href = "index.html"; // Volver al menú principal
});

// --- INICIALIZACIÓN ---
canvas.width = ANCHO_PANTALLA;
canvas.height = ALTO_PANTALLA;
loadHighScore();
// showScreen(startScreen); // Se llama después de cargar las imágenes