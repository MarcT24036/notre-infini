
import './style.css';
import './poetry.css';

import { PoetryEngine } from './poetry-engine.js';

import { getPoetryMemories } from './database.js';

/* =========================
   INITIALISATION DU MOTEUR
========================= */

let engine = new PoetryEngine([]);

let isTurning = false;


/* =========================
   ÉLÉMENTS HTML
========================= */

const title = document.getElementById('poem-title');

const author = document.getElementById('poem-author');

const poemText = document.getElementById('poem-text');

const rightTitle = document.getElementById('right-poem-title');

const rightAuthor = document.getElementById('right-poem-author');

const rightText = document.getElementById('right-poem-text');

const leftNumber = document.getElementById('left-page-number');

const rightNumber = document.getElementById('right-page-number');

const counter = document.getElementById('book-counter');

const previousButton = document.getElementById('previous-page');

const nextButton = document.getElementById('next-page');

const turningPage = document.getElementById('turning-page');


/* =========================
   AFFICHAGE DU MANUSCRIT
========================= */


function renderBook() {

    const leftEntry = engine.currentEntry;

    const rightEntry = engine.rightEntry;


    /* Page de gauche */

    title.textContent =
        leftEntry?.title ?? 'À écrire ensemble';

    author.textContent =
        leftEntry?.author ?? '';

    poemText.textContent =
        leftEntry?.text ?? '';

    leftNumber.textContent =
        leftEntry ? engine.leftPageNumber : '';


    /* Page de droite */

    rightTitle.textContent =
        rightEntry?.title ?? '';

    rightAuthor.textContent =
        rightEntry?.author ?? '';

    rightText.textContent =
        rightEntry?.text ?? '';


    rightNumber.textContent =
        rightEntry ? engine.rightPageNumber : '';


    /* Navigation */

    counter.textContent = engine.totalEntries > 0

        ? `${engine.currentSpread} / ${engine.totalSpreads}`

        : '0 / 0';


    previousButton.disabled =
        isTurning || !engine.canGoPrevious;

    nextButton.disabled =
        isTurning || !engine.canGoNext;

}



/* =========================
   TOURNER UNE PAGE
========================= */

function turnPage(direction) {

    if (isTurning) return;

    if (direction === 'next' && !engine.canGoNext) return;

    if (direction === 'previous' && !engine.canGoPrevious) return;


    const mobile = window.matchMedia(
        '(max-width: 768px)'
    ).matches;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;


    function changeEntry() {

        if (direction === 'next') {

            engine.next();

        } else {

            engine.previous();
        }

        renderBook();
    }


    if (mobile || reducedMotion) {

        changeEntry();

        return;
    }


    isTurning = true;

    previousButton.disabled = true;
    nextButton.disabled = true;

    turningPage.className = direction === 'next'
        ? 'turn-next'
        : 'turn-previous';


    setTimeout(() => {

        changeEntry();

    }, 500);


    setTimeout(() => {

        turningPage.className = '';

        isTurning = false;

        renderBook();

    }, 1000);

}


/* =========================
   ÉVÉNEMENTS
========================= */

nextButton.addEventListener('click', () => {

    turnPage('next');

});

previousButton.addEventListener('click', () => {

    turnPage('previous');

});


/* Navigation au clavier */

document.addEventListener('keydown', event => {

    if (event.key === 'ArrowRight') {

        turnPage('next');

    }

    if (event.key === 'ArrowLeft') {

        turnPage('previous');

    }

});


/* =========================
   INITIALISATION
========================= */

async function initializePoetry() {

    const instruction = document.querySelector(
        '.poetry-instruction'
    );

    const originalInstruction =
        instruction?.textContent;

    previousButton.disabled = true;
    nextButton.disabled = true;

    title.textContent = 'Les pages prennent vie...';

    if (instruction) {
        instruction.textContent =
            'Nos mots retrouvent leur place...';
    }

    try {

        const memories = await getPoetryMemories();

        const entries = memories.map(memory => ({

            id: memory.id,

            title: memory.title,

            author: memory.author,

            text: memory.content

        }));

        engine = new PoetryEngine(entries);

        renderBook();

        if (instruction) {

            instruction.textContent =
                entries.length > 0
                    ? originalInstruction
                    : 'Il nous reste une infinité de mots à écrire.';

        }

    } catch (error) {

        console.error(
            'Impossible de charger notre livre :',
            error
        );

        title.textContent =
            'Nos mots se reposent un instant...';

        if (instruction) {
            instruction.textContent =
                'Impossible de charger les œuvres. Actualise la page.';
        }
    }
}

initializePoetry();
