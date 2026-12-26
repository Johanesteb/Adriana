/* ==========================================================
   NAVIDAD  —  LÓGICA ADICIONAL
   NO modifica script.js ni cumple.js. Solo los complementa.
   Se carga DESPUÉS de los dos, al final del <body>.
   ========================================================== */


/* ----------------------------------------------------------
   1. CONFIGURACIÓN  (lo único que necesitas editar aquí)
   ---------------------------------------------------------- */

// Música exclusiva de Navidad (suena sola al entrar a la sección).
// Puedes poner más de una: ["audio/navidad1.mp3", "audio/navidad2.mp3"]
const CANCIONES_NAVIDAD = ["audio/navidad1.mp3"];

// Volumen de la canción de Navidad: 0.0 = mudo, 1.0 = máximo.
// Está suave, de fondo. Súbelo o bájalo a tu gusto (ej: 0.2 más bajo, 0.5 más alto).
const VOLUMEN_NAVIDAD = 0.03;

// --- PUERTA DE TIEMPO ---
// La página queda ABIERTA hasta el final del 26 de diciembre de 2026.
// Desde el 27 de diciembre de 2026 (00:00) se cierra de forma indefinida.
// Mes va de 0 a 11, así que diciembre = 11.
const FECHA_CIERRE = new Date(2026, 11, 27, 0, 0, 0);   // 27 dic 2026, 00:00

// LLAVE SECRETA para que TÚ puedas entrar aunque ya esté cerrada:
// abre el link agregándole  #abrir   al final. Ej: ...github.io/Adriana/#abrir
// (guárdalo solo para ti)
const LLAVE_SECRETA = "abrir";


/* ----------------------------------------------------------
   2. ESTADO INTERNO
   ---------------------------------------------------------- */
let enNavidad = false;
let indiceCancionNavidad = 0;
let nieveEncendida = false;
let estadoPrevioNav = { musicaSonando: false, textoFooter: "" };


/* ----------------------------------------------------------
   3. PUERTA DE TIEMPO
   Si ya pasó la fecha de cierre, se tapa TODO con la pantalla
   de despedida. La llave secreta (#abrir) la salta.
   ---------------------------------------------------------- */
function paginaEstaCerrada() {
    // Llave secreta: #abrir en el enlace deja entrar siempre
    if (window.location.hash === '#' + LLAVE_SECRETA) return false;
    return new Date() >= FECHA_CIERRE;
}

function revisarPuerta() {
    const puerta = document.getElementById('puerta-cerrada');
    if (!puerta) return;

    if (paginaEstaCerrada()) {
        puerta.classList.add('visible');
        // Silencia la música si estaba sonando
        try { if (typeof music !== 'undefined' && music) music.pause(); } catch (e) {}
    } else {
        puerta.classList.remove('visible');
    }
}

// Si alguien agrega/quita #abrir sin recargar, respondemos al momento
window.addEventListener('hashchange', revisarPuerta);


/* ----------------------------------------------------------
   4. NAVEGACIÓN AL MUNDO DE NAVIDAD
   Misma mecánica que el cumpleaños: esconde los otros mundos,
   muestra el navideño, y al salir restaura todo.
   ---------------------------------------------------------- */
function irANavidad() {
    if (enNavidad) return;

    // Si veníamos del cumpleaños, lo cerramos primero (reutiliza su salida)
    if (typeof enCumple !== 'undefined' && enCumple) {
        irAInicio();
    }

    enNavidad = true;

    // El tema navideño ya es el de la página, así que no cambiamos data-theme.
    // (El fondo y los colores se mantienen.)

    document.querySelector('.hero').classList.add('oculto');
    document.querySelector('main.container').classList.add('oculto');
    document.getElementById('theme-toggler').classList.add('oculto');

    document.getElementById('vista-navidad').classList.remove('oculto');

    const footer = document.getElementById('footer-text');
    estadoPrevioNav.textoFooter = footer.innerText;
    footer.innerText = "Feliz Navidad 🎄 2026";

    animarSeccionesNavidad();
    ponerMusicaDeNavidad();
    marcarNavModo('navidad');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function volverDeNavidad() {
    if (!enNavidad) return;
    enNavidad = false;

    // Parar el video si estaba sonando
    const vid = document.getElementById('video-navidad');
    if (vid) { try { vid.pause(); } catch (e) {} }

    document.getElementById('vista-navidad').classList.add('oculto');

    document.querySelector('.hero').classList.remove('oculto');
    document.querySelector('main.container').classList.remove('oculto');
    document.getElementById('theme-toggler').classList.remove('oculto');

    document.getElementById('footer-text').innerText = estadoPrevioNav.textoFooter;

    restaurarMusicaNavidad();
    marcarNavModo('inicio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Marca cuál botón del menú está activo (los tres mundos)
function marcarNavModo(vista) {
    const ini = document.getElementById('nav-inicio');
    const cmp = document.getElementById('nav-cumple');
    const nav = document.getElementById('nav-navidad');
    if (ini) ini.classList.toggle('activo', vista === 'inicio');
    if (cmp) cmp.classList.toggle('activo', vista === 'cumple');
    if (nav) nav.classList.toggle('activo', vista === 'navidad');
}

function animarSeccionesNavidad() {
    document.querySelectorAll('#vista-navidad .fade-in').forEach((el, i) => {
        el.classList.remove('visible');
        setTimeout(() => el.classList.add('visible'), 180 * i + 100);
    });
}


/* ----------------------------------------------------------
   5. MÚSICA DE NAVIDAD
   ---------------------------------------------------------- */
function ponerMusicaDeNavidad() {
    if (typeof music === 'undefined' || !music) return;
    estadoPrevioNav.musicaSonando = !music.paused;

    indiceCancionNavidad = 0;
    music.src = CANCIONES_NAVIDAD[indiceCancionNavidad];
    music.currentTime = 0;

    // Guardamos el volumen anterior y ponemos la navideña suave
    estadoPrevioNav.volumen = (typeof music.volume === 'number') ? music.volume : 1;
    music.volume = VOLUMEN_NAVIDAD;

    const intento = music.play();
    if (intento) {
        intento
            .then(() => { musicBtn.innerText = '⏸️ Pausar'; })
            .catch(() => { musicBtn.innerText = '🎵 Música'; });
    }
}

function restaurarMusicaNavidad() {
    if (typeof music === 'undefined' || !music) return;
    // Devolvemos el volumen normal al salir de Navidad
    music.volume = (typeof estadoPrevioNav.volumen === 'number') ? estadoPrevioNav.volumen : 1;
    music.src = playlist[currentSongIndex];
    if (estadoPrevioNav.musicaSonando) {
        music.play().catch(() => {});
        musicBtn.innerText = '⏸️ Pausar';
    } else {
        music.pause();
        musicBtn.innerText = '🎵 Música';
    }
}

// El botón ⏭️ dentro de Navidad salta entre las canciones navideñas.
// Respetamos el reemplazo que ya hizo cumple.js: encadenamos sobre él.
const nextSongAntesDeNavidad = window.nextSong;
window.nextSong = function () {
    if (enNavidad) {
        indiceCancionNavidad = (indiceCancionNavidad + 1) % CANCIONES_NAVIDAD.length;
        music.src = CANCIONES_NAVIDAD[indiceCancionNavidad];
        music.play().catch(() => {});
        musicBtn.innerText = '⏸️ Pausar';
    } else {
        nextSongAntesDeNavidad();
    }
};


/* ----------------------------------------------------------
   6. NIEVE PIXELADA
   Cae de fondo mientras el tema sea "navidad".
   ---------------------------------------------------------- */
function crearCopo() {
    const cont = document.getElementById('nieve-container');
    if (!cont) return;
    if (document.body.getAttribute('data-theme') !== 'navidad') return;

    const copo = document.createElement('div');
    copo.className = 'copo';
    const tam = Math.floor(Math.random() * 5 + 4);      // 4-8 px (cuadritos más visibles)
    copo.style.setProperty('--s', tam + 'px');
    copo.style.left = Math.random() * 100 + 'vw';
    copo.style.setProperty('--d', (Math.random() * 5 + 6) + 's');     // 6-11 s
    copo.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
    copo.style.opacity = (Math.random() * 0.5 + 0.45).toFixed(2);

    cont.appendChild(copo);
    setTimeout(() => copo.remove(), 12000);
}

function arrancarNieve() {
    if (nieveEncendida) return;
    nieveEncendida = true;
    setInterval(crearCopo, 140);
}

/* --- Llenar la guirnalda de focos de colores --- */
function construirGuirnalda() {
    const ul = document.getElementById('guirnalda-focos');
    if (!ul || ul.children.length) return;

    const colores = ['#e8b84b', '#c33a3a', '#2f7a63', '#7bdff2', '#b892ff', '#ff5d8f'];
    // cuántos focos según el ancho de pantalla
    const cuantos = Math.max(10, Math.min(28, Math.floor(window.innerWidth / 58)));

    for (let i = 0; i < cuantos; i++) {
        const li = document.createElement('li');
        const foco = document.createElement('span');
        foco.className = 'foco';
        foco.style.setProperty('--c', colores[i % colores.length]);
        foco.style.setProperty('--retraso', (i * 0.18).toFixed(2) + 's');
        // se cuelgan alternando altura: efecto de cuerda ondulada
        foco.style.setProperty('--cuelga', (i % 2 === 0 ? 8 : 18) + 'px');
        li.appendChild(foco);
        ul.appendChild(li);
    }
}


/* ----------------------------------------------------------
   6d. TEXTOS DEL TEMA NAVIDAD AL ROTAR ESTILOS
   script.js no conoce "navidad", así que al rotar a ese tema
   pondría el texto de mint. Envolvemos nextTheme para corregir
   el divisor y el footer cuando el tema activo sea navidad,
   y para prender/apagar la nieve al rotar.
   ---------------------------------------------------------- */
if (typeof window.nextTheme === 'function') {
    const nextThemeOriginal = window.nextTheme;
    window.nextTheme = function () {
        nextThemeOriginal();   // deja que script.js rote y ponga su texto
        const tema = document.body.getAttribute('data-theme');
        if (tema === 'navidad') {
            const icon = document.getElementById('theme-icon');
            const footer = document.getElementById('footer-text');
            if (icon)   icon.innerText   = "🎄 Nuestra primera Navidad 🎄";
            if (footer) footer.innerText = "Feliz Navidad 🎄 2026";
            arrancarNieve();
            construirGuirnalda();
        }
        // limpiar nieve vieja al salir de navidad la maneja el CSS (display:none)
    };
}


/* ----------------------------------------------------------
   6c. ARREGLO: colores del confeti del cumpleaños
   En la versión actual, cumple.js usa COLORES_CONFETI pero la
   constante no estaba definida, así que entrar al cumpleaños
   lanzaba un error y el confeti no caía. La definimos aquí
   (navidad.js carga después) sin tocar cumple.js.
   ---------------------------------------------------------- */
if (typeof window.COLORES_CONFETI === 'undefined') {
    window.COLORES_CONFETI = ['#e8b84b', '#c33a3a', '#2f7a63', '#f3ece0', '#7a2230', '#ffd166'];
}


/* ----------------------------------------------------------
   7. ARRANQUE
   ---------------------------------------------------------- */
(function initNavidad() {
    // 1) ¿La página debe estar cerrada? (fecha o llave secreta)
    revisarPuerta();

    // 2) Meter "navidad" en la rotación de temas de script.js, como el activo.
    //    Así el botón "Cambiar Estilo" incluye navidad, y al salir del
    //    cumpleaños la página vuelve a navidad (no a dark).
    //    No tocamos script.js: solo ajustamos sus variables globales.
    try {
        if (typeof themes !== 'undefined' && Array.isArray(themes)) {
            if (!themes.includes('navidad')) themes.unshift('navidad');  // queda en índice 0
            currentThemeIndex = themes.indexOf('navidad');
        }
    } catch (e) {}

    // 3) Nieve y guirnalda, si el tema navideño está activo
    if (document.body.getAttribute('data-theme') === 'navidad') {
        arrancarNieve();
        construirGuirnalda();
    }
})();


/* ----------------------------------------------------------
   8. REGALOS QUE SE ABREN AL TOCAR
   Primer toque: abre (el moño vuela, el papel se desvanece).
   Segundo toque: muestra la imagen en grande (modal).
   ---------------------------------------------------------- */
function abrirRegaloImg(fig) {
    if (!fig) return;

    if (fig.classList.contains('abierto')) {
        // ya está abierto: al tocar de nuevo, verla en grande
        const img = fig.querySelector('.regalo-img');
        if (img && typeof openModal === 'function') openModal(img.src);
        return;
    }

    fig.classList.add('abierto');
    if (typeof lanzarConfeti === 'function') lanzarConfeti(28);
}

// Abrir también con el teclado (Enter o barra espaciadora)
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const fig = document.activeElement;
    if (fig && fig.classList && fig.classList.contains('regalo-caja')) {
        e.preventDefault();
        abrirRegaloImg(fig);
    }
});
