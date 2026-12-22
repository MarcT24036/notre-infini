
import './style.css';
import './login.css';

import {
    signIn,
    getCurrentUser,
    getProfile
} from './auth.js';


const form =
    document.getElementById('login-form');

const button =
    document.getElementById('login-button');

const status =
    document.getElementById('login-status');


/* =========================
   SESSION EXISTANTE
========================= */

async function checkExistingSession() {

    try {

        const user = await getCurrentUser();

        if (!user) return;

        const profile = await getProfile(user.id);

        if (profile) {

            window.location.replace(import.meta.env.BASE_URL);

        }

    } catch (error) {

        status.textContent =
            "Impossible de vérifier la session.";

        status.className = 'error';

    }

}


/* =========================
   CONNEXION
========================= */

form.addEventListener('submit', async event => {

    event.preventDefault();

    const email =
        document.getElementById('email').value.trim();

    const password =
        document.getElementById('password').value;


    button.disabled = true;

    button.textContent = 'Ouverture de notre univers...';

    status.className = '';

    status.textContent = '';


    try {

        const profile = await signIn(email, password);

        status.textContent =
            `Bienvenue, ${profile.display_name} ♡`;

        setTimeout(() => {

            window.location.replace(import.meta.env.BASE_URL);

        }, 1000);

    } catch (error) {

        status.textContent =
            error.message || 'Connexion impossible.';

        status.className = 'error';

        button.disabled = false;

        button.textContent =
            'Entrer dans notre univers ✧';

    }

});


checkExistingSession();
