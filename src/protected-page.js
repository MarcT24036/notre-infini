import './style.css';
import { requireAuth, signOut } from './auth.js';

const pages = {
    universe: () => import('./main.js'),
    album: () => import('./album.js'),
    poetry: () => import('./poetry.js'),
    create: () => import('./create.js')
};

async function initializePage() {
    try {
        const profile = await requireAuth();

        if (!profile) return;

        const page = document.body.dataset.page;

        if (!pages[page]) {
            throw new Error('Page inconnue.');
        }

        createLogoutButton();

        await pages[page]();

        document.body.classList.add('page-ready');

requestAnimationFrame(() => {
    document.documentElement.classList.remove('auth-pending');
});

    } catch (error) {
        console.error('Erreur de chargement :', error);
    }
}

function createLogoutButton() {
    const header = document.querySelector('header');

    if (!header) return;

    const button = document.createElement('button');

    button.id = 'logout-button';
    button.type = 'button';
    button.textContent = 'Déconnexion';

    button.addEventListener('click', async () => {
        button.disabled = true;

        try {
            await signOut();
        } catch (error) {
            console.error('Erreur de déconnexion :', error);
            button.disabled = false;
            alert('Impossible de se déconnecter.');
        }
    });

    header.appendChild(button);
}

initializePage();