
import './style.css';

import {
    generatePositions,
    generateConnections,
    getUniverseBounds
} from './constellation-engine.js';

import { getCurrentUser } from './auth.js';

import { playIntro } from './intro.js';

import {
  getUniverseMemories,
  getDiscoveries,
  discoverMemory,
  getImageUrl,
  hasSeenIntro,
  markIntroSeen
} from './database.js';

const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

let stars = [];

const STAR_COUNT = 350;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    createStars();
}

function createStars() {
    stars = [];

    for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.5 + 0.2,
            opacity: Math.random(),
            speed: Math.random() * 0.002 + 0.001,
            phase: Math.random() * Math.PI * 2,
            golden: Math.random() < 0.12
        });
    }
}

function drawBackground() {
    const gradient = ctx.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.4,
        0,
        canvas.width * 0.5,
        canvas.height * 0.4,
        Math.max(canvas.width, canvas.height)
    );

    gradient.addColorStop(0, '#19213d');
    gradient.addColorStop(0.5, '#0c1124');
    gradient.addColorStop(1, '#060914');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawStars(time) {
    stars.forEach(star => {
        const twinkle =
            (Math.sin(time * star.speed + star.phase) + 1) / 2;

        const opacity = 0.15 + twinkle * star.opacity * 0.85;

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = star.golden
            ? `rgba(255, 220, 150, ${opacity})`
            : `rgba(255, 255, 255, ${opacity})`;

        ctx.shadowBlur = star.radius * 4;

        ctx.shadowColor = star.golden
            ? '#d4b77e'
            : '#ffffff';

        ctx.fill();
    });

    ctx.shadowBlur = 0;
}

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

function animate(time) {
    drawBackground();
    drawStars(time);

    if (!reducedMotion.matches) {
        requestAnimationFrame(animate);
    }
}

window.addEventListener('resize', () => {
    resizeCanvas();

    if (reducedMotion.matches) {
        drawBackground();
        drawStars(0);
    }
});

resizeCanvas();
requestAnimationFrame(animate);


/* =========================
   MOTEUR DE NOTRE UNIVERS
========================= */

const SVG_NS = 'http://www.w3.org/2000/svg';

const universe = document.getElementById('universe');
const world = document.getElementById('universe-world');
const memoryStars = document.getElementById('memory-stars');
const constellationLines = document.getElementById('constellation-lines');

const modal = document.getElementById('memory-modal');
const closeMemory = document.getElementById('close-memory');

let universeStars = [];
let connections = [];
let bounds = getUniverseBounds([]);
let currentUserId = null;

/* =========================
   SOUVENIRS DÉCOUVERTS
========================= */

const discovered = new Set();
const pendingDiscoveries = new Set();

function updateCounter() {
    const count = universeStars.filter(
        star => discovered.has(star.id)
    ).length;

    document.getElementById('discovered-count').textContent =
        count;

    document.getElementById('total-stars').textContent =
        universeStars.length;
}

async function discoverStar(id) {

    if (discovered.has(id)) return true;

    if (pendingDiscoveries.has(id)) return false;

    pendingDiscoveries.add(id);

    try {

        await discoverMemory(id);

        discovered.add(id);

        updateCounter();

        return true;

    } catch (error) {

        console.error(
            'Erreur de sauvegarde de la découverte :',
            error
        );

        return false;

    } finally {

        pendingDiscoveries.delete(id);

    }
}


/* =========================
   CRÉATION DES ÉTOILES
========================= */

function createConstellation() {

    memoryStars.replaceChildren();
    constellationLines.replaceChildren();

    const starMap = new Map(
        universeStars.map(star => [star.id, star])
    );

    connections.forEach(([firstId, secondId]) => {

        const first = starMap.get(firstId);
        const second = starMap.get(secondId);

        if (!first || !second) return;

        const line = document.createElementNS(
            SVG_NS,
            'line'
        );

        line.setAttribute('x1', first.x);
        line.setAttribute('y1', first.y);
        line.setAttribute('x2', second.x);
        line.setAttribute('y2', second.y);

        constellationLines.appendChild(line);
    });

    universeStars.forEach(memory => {

        const star = document.createElementNS(
            SVG_NS,
            'g'
        );

        star.classList.add('memory-star');

        star.setAttribute(
            'transform',
            `translate(${memory.x} ${memory.y})`
        );

        star.setAttribute('role', 'button');
        star.setAttribute('tabindex', '0');

        star.setAttribute(
            'aria-label',
            `Découvrir l'étoile ${memory.id}`
        );

        star.innerHTML = `
            <circle class="star-halo" r="18"/>

            <path class="star-shape"
                  d="M0 -9
                     Q1 -1 9 0
                     Q1 1 0 9
                     Q-1 1 -9 0
                     Q-1 -1 0 -9"/>

            <circle r="20" fill="transparent"/>
        `;

        star.querySelector('.star-shape')
            .style.animationDelay =
                `${Math.random() * 3}s`;

        if (discovered.has(memory.id)) {

    star.classList.add('discovered');

} else if (
    memory.surprise &&
    memory.created_by !== currentUserId
) {

    star.classList.add('surprise');

}

  async function activateStar() {

    openMemory(memory);

    const success = await discoverStar(memory.id);

    if (success) {

    star.classList.remove('surprise');

    star.classList.add('discovered');

    }
  }

        star.addEventListener('click', () => {
            if (!suppressClick) activateStar();
        });

        star.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                activateStar();
            }
        });

        memoryStars.appendChild(star);
    });

    updateCounter();
}


/* =========================
   CAMÉRA ET ZOOM
========================= */

const camera = {
    x: 0,
    y: 0,
    scale: 1
};

let minZoom = 0.2;
let maxZoom = 5;

function updateCamera() {
    world.setAttribute(
        'transform',
        `translate(${camera.x} ${camera.y})
         scale(${camera.scale})`
    );
}

function resetView() {

    const width = universe.clientWidth;
    const height = universe.clientHeight;

    const fitScale = Math.min(
        width / bounds.width,
        height / bounds.height
    );

    camera.scale = Math.min(fitScale, 1.5);

    minZoom = camera.scale * 0.25;
    maxZoom = Math.max(5, camera.scale * 5);

    camera.x = width / 2 -
        (bounds.minX + bounds.width / 2) * camera.scale;

    camera.y = height / 2 -
        (bounds.minY + bounds.height / 2) * camera.scale;

    updateCamera();
}

function zoomAt(factor, x, y) {

    const oldScale = camera.scale;

    const newScale = Math.min(
        maxZoom,
        Math.max(minZoom, oldScale * factor)
    );

    const ratio = newScale / oldScale;

    camera.x = x - (x - camera.x) * ratio;
    camera.y = y - (y - camera.y) * ratio;

    camera.scale = newScale;

    updateCamera();
}

universe.addEventListener('wheel', event => {

    event.preventDefault();

    const rect = universe.getBoundingClientRect();

    zoomAt(
        Math.exp(-event.deltaY * 0.001),
        event.clientX - rect.left,
        event.clientY - rect.top
    );

}, { passive: false });

document.getElementById('zoom-in')
    .addEventListener('click', () => {
        zoomAt(
            1.25,
            universe.clientWidth / 2,
            universe.clientHeight / 2
        );
    });

document.getElementById('zoom-out')
    .addEventListener('click', () => {
        zoomAt(
            0.8,
            universe.clientWidth / 2,
            universe.clientHeight / 2
        );
    });

document.getElementById('reset-view')
    .addEventListener('click', resetView);


/* =========================
   DÉPLACEMENT ET PINCH ZOOM
========================= */

const pointers = new Map();

let suppressClick = false;
let totalMovement = 0;

function getPointerPosition(event) {
    const rect = universe.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

function getPinchState() {
    const [first, second] = [...pointers.values()];

    return {
        distance: Math.hypot(
            second.x - first.x,
            second.y - first.y
        ),

        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2
    };
}

universe.addEventListener('pointerdown', event => {

    if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
    }

    if (pointers.size === 0) {
        suppressClick = false;
        totalMovement = 0;
    }

    pointers.set(
        event.pointerId,
        getPointerPosition(event)
    );

    if (pointers.size > 1) {
        suppressClick = true;
    }

    event.target.setPointerCapture(event.pointerId);
});

universe.addEventListener('pointermove', event => {

    if (!pointers.has(event.pointerId)) return;

    const previous = pointers.get(event.pointerId);
    const current = getPointerPosition(event);

    if (pointers.size === 1) {

        const dx = current.x - previous.x;
        const dy = current.y - previous.y;

        totalMovement += Math.hypot(dx, dy);

        if (totalMovement > 5) {
            suppressClick = true;
            universe.classList.add('dragging');
        }

        if (suppressClick) {
            camera.x += dx;
            camera.y += dy;
            updateCamera();
        }

        pointers.set(event.pointerId, current);

    } else if (pointers.size === 2) {

        const before = getPinchState();

        pointers.set(event.pointerId, current);

        const after = getPinchState();

        if (before.distance > 0) {

            zoomAt(
                after.distance / before.distance,
                before.x,
                before.y
            );

            camera.x += after.x - before.x;
            camera.y += after.y - before.y;

            updateCamera();
        }

        suppressClick = true;

    } else {
        pointers.set(event.pointerId, current);
    }
});

function endPointer(event) {
    pointers.delete(event.pointerId);

    if (pointers.size === 0) {
        universe.classList.remove('dragging');
    }
}

universe.addEventListener('pointerup', endPointer);
universe.addEventListener('pointercancel', endPointer);
universe.addEventListener('lostpointercapture', endPointer);


/* =========================
   FENÊTRE DE SOUVENIR
========================= */

let activeMemoryRequest = 0;

async function openMemory(memory) {

    const requestId = ++activeMemoryRequest;

    document.getElementById('memory-title').textContent =
        memory.title;

    document.getElementById('memory-date').textContent =
        memory.memory_date
            ? new Date(
                memory.memory_date + 'T12:00:00'
            ).toLocaleDateString('fr-CA', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            })
            : '';

    document.getElementById('memory-text').textContent =
        memory.content;

    const image = document.getElementById('memory-image');

    image.hidden = true;
    image.removeAttribute('src');

    if (!modal.open) {
        modal.showModal();
    }

    if (!memory.image_path) return;

    try {

        const imageUrl = await getImageUrl(
            memory.image_path
        );

        if (
            requestId !== activeMemoryRequest ||
            !modal.open
        ) return;

        image.src = imageUrl;
        image.alt = memory.title;
        image.hidden = false;

    } catch (error) {

        console.error(
            'Impossible de charger la photographie :',
            error
        );

    }
}

closeMemory.addEventListener('click', () => {
    modal.close();
});

modal.addEventListener('click', event => {
    if (event.target === modal) {
        modal.close();
    }
});


/* =========================
   INITIALISATION
========================= */

async function initializeUniverse() {

    const instruction =
        document.querySelector('.instruction');

    const originalInstruction =
        instruction?.textContent;

    if (instruction) {
        instruction.textContent =
            'Notre univers prend vie...';
    }

    try {

        const [memories, discoveries, user] =
    await Promise.all([
        getUniverseMemories(),
        getDiscoveries(),
        getCurrentUser()
    ]);

if (!user) {
    throw new Error('Utilisateur non authentifié.');
}

currentUserId = user.id;

        universeStars = memories.filter(memory =>
            Number.isFinite(memory.x) &&
            Number.isFinite(memory.y)
        );

        discovered.clear();

        discoveries.forEach(id => {
            discovered.add(id);
        });
        universeStars.forEach(memory => {

    if (memory.created_by === currentUserId) {

        discovered.add(memory.id);

    }

});

        connections =
            generateConnections(universeStars);

        bounds =
            getUniverseBounds(universeStars);

        createConstellation();

        resetView();

        if (instruction) {

            instruction.textContent =
                universeStars.length > 0
                    ? originalInstruction
                    : 'Notre univers attend sa première étoile.';

        }

    } catch (error) {

        console.error(
            'Impossible de charger notre univers :',
            error
        );

        if (instruction) {
            instruction.textContent =
                'Notre univers est momentanément inaccessible. Actualise la page.';
        }

    }
}

initializeUniverse();


/* =========================
   INTRODUCTION CINÉMATOGRAPHIQUE
========================= */

const replayButton = document.getElementById(
    'replay-intro'
);

let introIsPlaying = false;


async function launchIntro() {

    if (introIsPlaying) return;

    introIsPlaying = true;

    replayButton.disabled = true;

    try {

        await playIntro();

        await markIntroSeen();

    } catch (error) {

        console.error(
            "Erreur liée à l'introduction :",
            error
        );

    } finally {

        introIsPlaying = false;

        replayButton.disabled = false;

    }

}


async function initializeIntro() {

    replayButton.disabled = true;

    try {

        const seen = await hasSeenIntro();

        if (!seen) {

            await launchIntro();

        }

    } catch (error) {

        console.error(
            "Impossible de vérifier l'introduction :",
            error
        );

    } finally {

        replayButton.disabled = false;

    }

}


replayButton.addEventListener('click', launchIntro);

initializeIntro();