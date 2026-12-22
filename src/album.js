
import './style.css';
import './album.css';
import { generatePolaroids } from './album-engine.js';
import {
    getAlbumMemories,
    getImageUrl
} from './database.js';
/* =========================
   DONNÉES DE L'ALBUM
========================= */

let photos = [];

let activePhotoRequest = 0;


/* =========================
   ÉLÉMENTS HTML
========================= */

const polaroids = document.getElementById('polaroids');

const modal = document.getElementById('polaroid-modal');

const largePolaroid = document.getElementById('large-polaroid');

const flipButton = document.getElementById('flip-polaroid');

const closeButton = document.getElementById('close-polaroid');

const largePhoto = document.getElementById('large-photo');

const placeholder = document.getElementById('photo-placeholder');


/* =========================
   CRÉATION DU TABLEAU
========================= */

function createBoard() {

    polaroids.replaceChildren();

    generatePolaroids(photos).forEach(photo => {
        const polaroid = document.createElement('button');

        polaroid.type = 'button';

        polaroid.classList.add('polaroid');

        polaroid.style.setProperty(
            '--rotation',
            `${photo.rotation}deg`
        );

        const pin = document.createElement('span');

        pin.classList.add('pin');
        pin.setAttribute('aria-hidden', 'true');

        const heart = document.createElement('span');

        heart.classList.add('handwritten-heart');
        heart.textContent = '♡';

        const message = document.createElement('span');

        message.classList.add('polaroid-message-text');
        message.textContent = photo.message;

        polaroid.append(pin, heart, message);

        polaroid.addEventListener('click', () => {
            openPolaroid(photo);
        });

        polaroids.appendChild(polaroid);
    });
}


/* =========================
   OUVERTURE D'UN SOUVENIR
========================= */

/* =========================
   OUVERTURE D'UN SOUVENIR
========================= */

async function openPolaroid(photo) {

    const requestId = ++activePhotoRequest;

    largePolaroid.classList.remove('flipped');

    flipButton.textContent = 'Voir le souvenir';

    document.getElementById('large-message')
        .textContent = photo.message;

    document.getElementById('large-caption')
        .textContent = photo.caption;

    document.getElementById('large-date')
        .textContent = [
            photo.date,
            photo.location
        ].filter(Boolean).join(' — ');

    largePhoto.hidden = true;
    largePhoto.removeAttribute('src');

    placeholder.hidden = false;
    placeholder.textContent = '♡';

    if (!modal.open) {
        modal.showModal();
    }

    if (!photo.image_path) return;

    try {

        const imageUrl = await getImageUrl(
            photo.image_path
        );

        if (
            requestId !== activePhotoRequest ||
            !modal.open
        ) return;

        largePhoto.onload = () => {

            if (
                requestId !== activePhotoRequest ||
                !modal.open
            ) return;

            largePhoto.hidden = false;
            placeholder.hidden = true;
        };

        largePhoto.onerror = () => {

            if (
                requestId !== activePhotoRequest ||
                !modal.open
            ) return;

            largePhoto.hidden = true;
            placeholder.hidden = false;

            placeholder.textContent =
                'Photographie indisponible';
        };

        largePhoto.alt = photo.caption;
        largePhoto.src = imageUrl;

    } catch (error) {

        console.error(
            'Impossible de charger la photographie :',
            error
        );

        if (
            requestId === activePhotoRequest &&
            modal.open
        ) {
            placeholder.textContent =
                'Photographie indisponible';
        }
    }
}


/* =========================
   RETOURNEMENT DU POLAROID
========================= */

flipButton.addEventListener('click', () => {

    const flipped = largePolaroid.classList.toggle('flipped');

    flipButton.textContent = flipped
        ? 'Revoir le message'
        : 'Voir le souvenir';
});


/* =========================
   FERMETURE
========================= */

closeButton.addEventListener('click', () => {
    modal.close();
});

modal.addEventListener('click', event => {

    if (event.target === modal) {
        modal.close();
    }
});

modal.addEventListener('close', () => {

    activePhotoRequest++;

    largePolaroid.classList.remove('flipped');

    flipButton.textContent = 'Voir le souvenir';

    largePhoto.onload = null;
    largePhoto.onerror = null;

    largePhoto.hidden = true;
    largePhoto.removeAttribute('src');

    placeholder.hidden = false;
    placeholder.textContent = '♡';
});


/* =========================
   GUIRLANDE LUMINEUSE
========================= */

function createFairyLights() {

    const container = document.querySelector('.fairy-lights');

    const ns = 'http://www.w3.org/2000/svg';

    const svg = document.createElementNS(ns, 'svg');

    svg.setAttribute('viewBox', '0 0 1000 65');
    svg.setAttribute('preserveAspectRatio', 'none');

    const cable = document.createElementNS(ns, 'path');

    cable.setAttribute(
        'd',
        'M0 0 Q125 70 250 0 Q375 70 500 0 Q625 70 750 0 Q875 70 1000 0'
    );

    cable.setAttribute('fill', 'none');
    cable.setAttribute('stroke', '#493522');
    cable.setAttribute('stroke-width', '2');

    svg.appendChild(cable);

    const length = cable.getTotalLength();

    for (let i = 0; i < 25; i++) {

        const point = cable.getPointAtLength(
            length * (i + 0.5) / 25
        );

        const bulb = document.createElementNS(ns, 'ellipse');

        bulb.setAttribute('cx', point.x);
        bulb.setAttribute('cy', point.y + 5);
        bulb.setAttribute('rx', '4');
        bulb.setAttribute('ry', '6');

        bulb.classList.add('light-bulb');

        bulb.style.animationDelay = `${(i % 5) * 0.5}s`;

        svg.appendChild(bulb);
    }

    container.replaceChildren(svg);
}


/* =========================
   INITIALISATION
========================= */

async function initializeAlbum() {

    const instruction = document.querySelector(
        '.album-instruction'
    );

    const originalInstruction =
        instruction?.textContent;

    createFairyLights();

    if (instruction) {
        instruction.textContent =
            'Nos souvenirs reprennent vie...';
    }

    try {

        const memories = await getAlbumMemories();

        photos = memories.map(memory => ({

            id: memory.id,

            message: memory.content,

            caption: memory.title,

            date: memory.memory_date
                ? new Date(
                    memory.memory_date + 'T12:00:00'
                ).toLocaleDateString('fr-CA', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                })
                : '',

            location: memory.location,

            image_path: memory.image_path,

            rotation: memory.rotation

        }));

        createBoard();

        if (instruction) {

            instruction.textContent =
                photos.length > 0
                    ? originalInstruction
                    : 'Il nous reste tant de souvenirs à immortaliser.';

        }

    } catch (error) {

        console.error(
            "Impossible de charger l'album :",
            error
        );

        if (instruction) {
            instruction.textContent =
                'Nos souvenirs sont momentanément inaccessibles. Actualise la page.';
        }
    }
}

initializeAlbum();
