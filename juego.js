// --- CONFIGURACIÓN DEL JUEGO v2.0 ---
const ANCHO_PANTALLA = 600;
const ALTO_PANTALLA = 600;

const MAX_VELOCIDAD_CORAZON = 18; // Ajustado para ser más jugable
const MAX_VELOCIDAD_ENEMIGO = 8;
const PUNTUACION_PREMIO = 100; 

// Colores
const COLOR_FONDO = "#FFF9FA"; 
const COLOR_TEXTO = "#333";
const COLOR_GAMEOVER = "#D68A9A";

// Frases bonitas que salen al agarrar corazones
const FRASES_AMOR = ["Te amo bebina!", "Eres la mejor", "Sigue asi!", "Besoss", "💖", "+1"];

// --- REFERENCIAS ---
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

// --- VARIABLES ---
let score = 0;
let vidas = 3;
let high_score = 0;
let juegoActivo = false;

// Velocidades
let velocidadBase = 3;

// Jugador
let jugador = { x: 0, y: 0, width: 60, height: 70 };

// Invulnerabilidad (Cuando te pegan)
let esInvulnerable = false;
let tiempoInvulnerable = 0; // Contador de tiempo
let parpadeo = false; // Para efecto visual

// Arrays para objetos múltiples (¡Ahora pueden caer varios a la vez!)
let corazones = [];
let enemigos = [];
let efectosFlotantes = []; // Para los textos que suben

// Imágenes
const assets = {};
let assetsLoaded = 0;
const totalAssets = 4; // jugador, corazon, enemigo, vale

function loadImage(name, src) {
    assets[name] = new Image();
    assets[name].src = src;
    assets[name].onload = () => {
        assetsLoaded++;
        if (assetsLoaded === totalAssets) {
            loadHighScore();
            showScreen(startScreen);
        }
    };
}

loadImage('jugador', 'jugador.png');
loadImage('corazon', 'corazon.png');
loadImage('enemigo', 'enemigo.png');
loadImage('vale', 'vale.png');

// --- FUNCIONES DE HIGH SCORE ---
function loadHighScore() {
    let savedScore = localStorage.getItem('catcherHighScore');
    if (savedScore) high_score = parseInt(savedScore);
    if (highScoreDisplay) highScoreDisplay.innerText = high_score;
}

function saveHighScore() {
    if (score > high_score) {
        high_score = score;
        localStorage.setItem('catcherHighScore', high_score.toString());
        if (highScoreDisplay) highScoreDisplay.innerText = high_score;
    }
}

// --- CLASES PARA OBJETOS ---

class Corazon {
    constructor() {
        this.width = 50;
        this.height = 50;
        this.x = Math.random() * (ANCHO_PANTALLA - this.width);
        this.y = -this.height;
        this.velocidad = velocidadBase + Math.random() * 2;
        
        // 10% de probabilidad de ser CORAZÓN DORADO
        this.esDorado = Math.random() < 0.1; 
    }

    draw() {
        if (this.esDorado) {
            // Efecto de brillo dorado
            ctx.shadowBlur = 20;
            ctx.shadowColor = "gold";
            ctx.drawImage(assets.corazon, this.x, this.y, this.width + 10, this.height + 10);
            ctx.shadowBlur = 0; // Reset
        } else {
            ctx.drawImage(assets.corazon, this.x, this.y, this.width, this.height);
        }
    }

    update() {
        this.y += this.velocidad;
    }
}

class Enemigo {
    constructor() {
        this.width = 60;
        this.height = 60;
        this.x = Math.random() * (ANCHO_PANTALLA - this.width);
        this.y = -this.height;
        this.velocidad = velocidadBase + Math.random() * 3;
    }

    draw() {
        ctx.drawImage(assets.enemigo, this.x, this.y, this.width, this.height);
    }

    update() {
        this.y += this.velocidad;
    }
}

class TextoFlotante {
    constructor(texto, x, y, color) {
        this.texto = texto;
        this.x = x;
        this.y = y;
        this.vida = 40; // Dura 40 frames
        this.color = color;
    }

    update() {
        this.y -= 2; // Sube
        this.vida--;
    }

    draw() {
        ctx.globalAlpha = this.vida / 40; // Se va desvaneciendo
        ctx.font = "bold 20px Arial";
        ctx.fillStyle = this.color;
        ctx.fillText(this.texto, this.x, this.y);
        ctx.globalAlpha = 1.0; // Reset
    }
}

// --- LOGICA DEL JUEGO ---

function spawnObjects() {
    // Crear corazones aleatoriamente (aprox cada 60 frames)
    if (Math.random() < 0.03) {
        corazones.push(new Corazon());
    }
    // Crear enemigos (más frecuente si tienes más puntos)
    let probabilidadEnemigo = 0.01 + (score * 0.001);
    if (Math.random() < probabilidadEnemigo) {
        enemigos.push(new Enemigo());
    }
}

function checkCollisions() {
    // 1. Corazones
    for (let i = corazones.length - 1; i >= 0; i--) {
        let c = corazones[i];
        
        // Colisión con jugador
        if (c.x < jugador.x + jugador.width &&
            c.x + c.width > jugador.x &&
            c.y < jugador.y + jugador.height &&
            c.y + c.height > jugador.y) {
            
            // Lógica de puntos
            if (c.esDorado) {
                score += 5;
                efectosFlotantes.push(new TextoFlotante("Hora del nib nab!", jugador.x, jugador.y, "gold"));
            } else {
                score += 1;
                // Frase aleatoria
                let frase = FRASES_AMOR[Math.floor(Math.random() * FRASES_AMOR.length)];
                efectosFlotantes.push(new TextoFlotante(frase, jugador.x, jugador.y, "#E6A4B4"));
            }

            // Aumentar dificultad suavemente
            if (score % 10 === 0) velocidadBase += 0.5;

            corazones.splice(i, 1); // Eliminar corazón
        } 
        // Si sale de la pantalla
        else if (c.y > ALTO_PANTALLA) {
            corazones.splice(i, 1);
        }
    }

    // 2. Enemigos
    for (let i = enemigos.length - 1; i >= 0; i--) {
        let e = enemigos[i];
        
        if (e.x < jugador.x + jugador.width &&
            e.x + e.width > jugador.x &&
            e.y < jugador.y + jugador.height &&
            e.y + e.height > jugador.y) {
            
            if (!esInvulnerable) {
                vidas -= 1;
                efectosFlotantes.push(new TextoFlotante("Cuidado peque!", jugador.x, jugador.y, "red"));
                
                // Activar invulnerabilidad
                esInvulnerable = true;
                tiempoInvulnerable = 120; // 2 segundos (a 60fps)
            }
            
            enemigos.splice(i, 1); // El enemigo desaparece al chocar
        }
        else if (e.y > ALTO_PANTALLA) {
            enemigos.splice(i, 1);
        }
    }
}

function resetGame() {
    score = 0;
    vidas = 3;
    velocidadBase = 3;
    corazones = [];
    enemigos = [];
    efectosFlotantes = [];
    esInvulnerable = false;
    
    jugador.x = (ANCHO_PANTALLA - jugador.width) / 2;
    jugador.y = ALTO_PANTALLA - jugador.height - 20;

    if(finalScoreDisplay) finalScoreDisplay.innerText = 0;
}

function gameLoop() {
    if (!juegoActivo) return;

    // Limpiar
    ctx.clearRect(0, 0, ANCHO_PANTALLA, ALTO_PANTALLA);

    // Generar objetos
    spawnObjects();

    // Actualizar y Dibujar Corazones
    corazones.forEach(c => { c.update(); c.draw(); });

    // Actualizar y Dibujar Enemigos
    enemigos.forEach(e => { e.update(); e.draw(); });

    // Actualizar y Dibujar Textos Flotantes
    efectosFlotantes.forEach((efecto, index) => {
        efecto.update();
        efecto.draw();
        if (efecto.vida <= 0) efectosFlotantes.splice(index, 1);
    });

    // Lógica del Jugador (Invulnerabilidad)
    if (esInvulnerable) {
        tiempoInvulnerable--;
        parpadeo = !parpadeo; // Alternar visibilidad
        
        if (tiempoInvulnerable <= 0) {
            esInvulnerable = false;
            parpadeo = false;
        }
    }

    // Dibujar Jugador (Si es invulnerable, parpadea)
    if (!esInvulnerable || parpadeo) {
        ctx.drawImage(assets.jugador, jugador.x, jugador.y, jugador.width, jugador.height);
    }

    checkCollisions();

    // HUD
    drawText(`Puntuación: ${score}`, 10, 30, COLOR_TEXTO, 20);
    drawText(`Vidas: ${vidas}`, ANCHO_PANTALLA - 90, 30, COLOR_TEXTO, 20);

    // Game Over
    if (vidas <= 0) {
        juegoActivo = false;
        saveHighScore();
        if(finalScoreDisplay) finalScoreDisplay.innerText = score;

        if (score >= PUNTUACION_PREMIO) {
            showScreen(prizeScreen);
        } else {
            showScreen(gameOverScreen);
        }
        return;
    }

    requestAnimationFrame(gameLoop);
}

function drawText(text, x, y, color, size) {
    ctx.font = `${size}px Arial`;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

// --- CONTROLES (Igual que antes) ---
let isDragging = false;

// Teclado
document.addEventListener('keydown', (e) => {
    if (juegoActivo) {
        if (e.key === 'ArrowLeft' || e.key === 'a') jugador.x -= 15;
        if (e.key === 'ArrowRight' || e.key === 'd') jugador.x += 15;
        jugador.x = Math.max(0, Math.min(jugador.x, ANCHO_PANTALLA - jugador.width));
    }
});

// Touch / Mouse (Para mover arrastrando)
function moverJugador(x) {
    jugador.x = x - jugador.width / 2;
    jugador.x = Math.max(0, Math.min(jugador.x, ANCHO_PANTALLA - jugador.width));
}

canvas.addEventListener('mousedown', (e) => { isDragging = true; moverJugador(e.offsetX); });
canvas.addEventListener('mousemove', (e) => { if(juegoActivo && isDragging) moverJugador(e.offsetX); });
canvas.addEventListener('mouseup', () => isDragging = false);

// Touch Eventos (iPad)
canvas.addEventListener('touchstart', (e) => {
    if(juegoActivo) {
        isDragging = true;
        e.preventDefault();
        var rect = canvas.getBoundingClientRect();
        moverJugador(e.touches[0].clientX - rect.left);
    }
}, {passive: false});

canvas.addEventListener('touchmove', (e) => {
    if(juegoActivo && isDragging) {
        e.preventDefault();
        var rect = canvas.getBoundingClientRect();
        moverJugador(e.touches[0].clientX - rect.left);
    }
}, {passive: false});

canvas.addEventListener('touchend', () => isDragging = false);

// --- PANTALLAS ---
function showScreen(screen) {
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    prizeScreen.style.display = 'none';
    if(screen) screen.style.display = 'flex';
}

// Botones
startButton.addEventListener('click', () => { showScreen(null); juegoActivo = true; resetGame(); gameLoop(); });
restartButton.addEventListener('click', () => { showScreen(null); juegoActivo = true; resetGame(); gameLoop(); });
menuButton.addEventListener('click', () => window.location.href = "index.html");
prizeRestartButton.addEventListener('click', () => { showScreen(null); juegoActivo = true; resetGame(); gameLoop(); });
prizeMenuButton.addEventListener('click', () => window.location.href = "index.html");

// Setup inicial
canvas.width = ANCHO_PANTALLA;
canvas.height = ALTO_PANTALLA;
loadHighScore();