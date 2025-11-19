// --- LISTAS DE DATOS ---

const razones = [
            "Amo tu forma de ser",
            "Amo lo inteligente que eres",
            "Amo cuando te pones bebina",
            "Amo todo tu cuerpo",
            "Amo cuando sonries",
            "Amo tus chistes y cuando te pones tea",
            "Amo que siempres estes ahi para mi",
            "Amo que siempre me apoyes a ser mejor",
            "Amo lo mucho que te esfuerzas para ser mejor",
            "Amo lo atenta y detallista que eres conmigo",
            "Amo tu sensibilidad y como sientes cada cosa",
            "Amo tu paciencia conmigo",
            "Amo tu personalidad",
            "Amo tu pasión por la música",
            "Amo tu carita cuando te despiertas por la mañana",
            "Amo que siempre quieras que estemos bien aunque la situacion sea dificil",
            "Amo tu energia",
            "Amo que seas tan decidida y proactiva",
            "Amo que sigas aqui a pesar de todo",
            "Amo la ilusión que tienes de nosotros",
            "Amo tus ojitos",
            "Amo tu boquita",
            "Amo cuando estas feliz",
            "Amo que siempre quieras incluirme en tu familia y amigos",
            "Amo que siempre pienses en mi para cualquier cosa",
            "Amo que siempre me des mas oportunidades aunque me equivoque mucho",
            "Amo que seas mía",
            "Amo cuando te ries de las cosas fomes que digo",
            "Amo que me incites a ser mejor persona",
            "Amo que siempre te preocupes cuando no almuerzo",
            "Amo que estes aqui, a por muchos años mas"
        ];

const recuerdos = [
            {
                "imagen": "recuerdos/cumple bebina.jpg",
                "texto": "cumple de la más princesa"
            },
            {
                "imagen" : "recuerdos/cumple tea.jpg",
                "texto": "cumple del más tea"
            },
            {
                "imagen": "recuerdos/mall.jpg",
                "texto": "VIVA EL MALL 🗣️"
            },
            {
                "imagen": "recuerdos/niu.jpg",
                "texto": "que rico el niu"
            },
            {
                "imagen": "recuerdos/carretea.jpg",
                "texto": "carreTEA"
            },
            {
                "imagen": "recuerdos/foto papas.jpg",
                "texto": "en esta foto parecemos papás"
            },
            {
                "imagen":"recuerdos/gala uai.jpg",
                "texto": "gala uai 💃"
            },
            {
                "imagen": "recuerdos/gala ing.jpg",
                "texto": "gala uc 💃"
            },
            {
                "imagen": "recuerdos/acai familia.jpg",
                "texto": "acai con la family"
            },
            {
                "imagen": "recuerdos/mit burger.jpg",
                "texto": "muy rica la hamburguesa del mit 🍔"

            },
            {
                "imagen": 'recuerdos/paseo sta lucia.jpg',
                "texto": "paseo por el cerrito"
            },
            {
                "imagen" : "recuerdos/tea.jpg",
                "texto": "un poquito tea"
            },
            {
                "imagen" : "recuerdos/tea extremo.jpg",
                "texto": "bastante tea"

            },
            {
                "imagen" : "recuerdos/halloween 1.jpg",
                "texto" : "Halloween coraline 👻"
            },
            {
                "imagen": "recuerdos/halloween 2.jpg",
                "texto":"Halloween phantom 👻"
            }
            
        ];

// --- FUNCIONES ---

// Referencias a los elementos del Modal
const modal = document.getElementById("miModal");
const modalImg = document.getElementById("modal-imagen");
const modalTexto = document.getElementById("modal-texto");

function mostrarRazon() {
    // Elegir razón al azar
    const razonElegida = razones[Math.floor(Math.random() * razones.length)];
    
    // Configurar el modal solo con texto
    modalImg.style.display = "none"; // Ocultamos la imagen
    modalTexto.innerText = razonElegida;
    
    // Mostrar modal
    modal.style.display = "block";
}

function mostrarRecuerdo() {
    // Elegir recuerdo al azar
    const recuerdoElegido = recuerdos[Math.floor(Math.random() * recuerdos.length)];
    
    // Configurar el modal con imagen y texto
    modalImg.src = recuerdoElegido.imagen;
    modalImg.style.display = "block"; // Mostramos la imagen
    modalTexto.innerText = recuerdoElegido.texto;
    
    // Mostrar modal
    modal.style.display = "block";
}

function cerrarModal() {
    modal.style.display = "none";
}

// Cerrar si se hace clic fuera del contenido
window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

function irAlJuego() {
    // Esto nos llevará a la página del juego (que haremos mañana)
    window.location.href = "juego.html";
}