
import './style.css';
import './create.css';
import { createMemory } from './database.js';


/* =========================
   ÉTAT DU FORMULAIRE
========================= */

let currentType = 'star';

let previewUrl = null;

let isSubmitting = false;



/* =========================
   ÉLÉMENTS HTML
========================= */

const form = document.getElementById('memory-form');

const choices = document.querySelectorAll('.choice');

const dynamicFields = document.getElementById('dynamic-fields');

const additionalFields = document.getElementById('additional-fields');

const content = document.getElementById('memory-content');

const status = document.getElementById('form-status');


/* =========================
   CONFIGURATION DES TYPES
========================= */

const configurations = {

    star: {

        title: 'Une nouvelle étoile',

        intro: 'Dépose un petit morceau de toi dans notre univers.',

        contentLabel: 'Ton message',

        placeholder: "Il y a des choses que j'aimerais te dire...",

        submit: 'Allumer cette étoile'

    },

    photo: {

        title: 'Un instant immortel',

        intro: 'Certains instants méritent de ne jamais disparaître.',

        contentLabel: 'Au dos de la photographie',

        placeholder: 'Ce jour-là, je me souviens...',

        submit: 'Immortaliser cet instant'

    },

    poetry: {

        title: 'Une nouvelle page',

        intro: "Il existe des mots qui racontent ce que le cœur ressent.",

        contentLabel: "Les mots que tu souhaites immortaliser",

        placeholder: 'Écris ou dépose ici les mots de ton choix...',

        submit: 'Inscrire ces mots'

    }

};


/* =========================
   CHAMPS RÉUTILISABLES
========================= */

function titleField(label, placeholder) {

    return `
        <div class="form-field">

            <label for="memory-title">${label}</label>

            <input
                id="memory-title"
                name="title"
                type="text"
                maxlength="150"
                placeholder="${placeholder}"
                required
            >

        </div>
    `;
}


function dateField() {

    return `
        <div class="form-field">

            <label for="memory-date">La date du souvenir</label>

            <input
                id="memory-date"
                name="date"
                type="date"
            >

        </div>
    `;
}


function photoField(required = false) {

    return `
        <div class="form-field">

            <label for="memory-image">
                Une photographie
            </label>

            <div class="photo-upload">

                <span class="upload-symbol">▣</span>

                <span class="upload-text">
                    Choisir une photographie
                </span>

                <input
                    id="memory-image"
                    name="image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Choisir une photographie"
                    ${required ? 'required' : ''}
                >

                <img
                    id="photo-preview"
                    alt="Aperçu de la photographie"
                    hidden
                >

            </div>

        </div>
    `;
}


function surpriseField() {

    return `
        <label class="letter-option">

            <input
                type="checkbox"
                name="surprise"
                checked
            >

            <span>
                Laisser ce souvenir comme une surprise
                à découvrir.
            </span>

        </label>
    `;
}


/* =========================
   FORMULAIRE DYNAMIQUE
========================= */

function renderForm(type) {

    releasePreview();

    currentType = type;

    const config = configurations[type];

    form.reset();

    status.textContent = '';
    status.className = '';

    document.getElementById('form-title')
        .textContent = config.title;

    document.getElementById('form-intro')
        .textContent = config.intro;

    document.getElementById('content-label')
        .textContent = config.contentLabel;

    document.getElementById('submit-label')
        .textContent = config.submit;

    content.placeholder = config.placeholder;


    if (type === 'star') {

        dynamicFields.innerHTML =

            titleField(
                'Le nom de cette étoile',
                'Un fragment de nous...'
            )

            + dateField();


        additionalFields.innerHTML =

            photoField()

            + surpriseField();

    }


    if (type === 'photo') {

        dynamicFields.innerHTML =

            titleField(
                'Le titre du souvenir',
                'Notre petite aventure...'
            )

            + dateField()

            + `
                <div class="form-field">

                    <label for="memory-location">
                        Le lieu
                    </label>

                    <input
                        id="memory-location"
                        name="location"
                        type="text"
                        maxlength="150"
                        placeholder="Quelque part avec toi..."
                    >

                </div>
            `;


        additionalFields.innerHTML =

            photoField(true)

            + `
                <label class="letter-option">

                    <input
                        type="checkbox"
                        name="addToUniverse"
                    >

                    <span>
                        Transformer également ce souvenir
                        en étoile dans notre univers.
                    </span>

                </label>
            `

            + surpriseField();

    }

if (type === 'poetry') {

    dynamicFields.innerHTML =

        titleField(
            "Le titre de l'œuvre",
            'Les mots qui restent...'
        )

        + `
            <div class="form-field">

                <label for="poem-author">
                    L'auteur
                </label>

                <input
                    id="poem-author"
                    name="author"
                    type="text"
                    maxlength="150"
                    placeholder="Un poète, un écrivain, ou toi..."
                    required
                >

            </div>
        `;

    additionalFields.innerHTML = surpriseField();

}
   


    choices.forEach(choice => {

        const active = choice.dataset.type === type;

        choice.classList.toggle('active', active);

        choice.setAttribute('aria-pressed', String(active));

    });


    initializePhotoPreview();

}
/* =========================
   COMPRESSION DES PHOTOGRAPHIES
========================= */

async function compressImage(file, quality = 0.75) {

    if (file.type === 'image/webp') {
        return file;
    }

    let bitmap = null;
    let objectUrl = null;
    let canvas = null;

    try {

        let source;

        // Méthode rapide utilisée sur les navigateurs compatibles
        if (typeof createImageBitmap === 'function') {
            try {
                bitmap = await createImageBitmap(file);
                source = bitmap;
            } catch (error) {
                console.warn('Décodage bitmap indisponible.', error);
            }
        }

        // Méthode alternative compatible avec Safari
        if (!source) {

            objectUrl = URL.createObjectURL(file);

            source = await new Promise((resolve, reject) => {

                const img = new Image();

                img.onload = () => resolve(img);

                img.onerror = () => reject(
                    new Error('Décodage de la photographie impossible.')
                );

                img.src = objectUrl;

            });
        }

        canvas = document.createElement('canvas');

        // Conservation de la résolution originale
        canvas.width = source.naturalWidth || source.width;
        canvas.height = source.naturalHeight || source.height;

        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('Canvas indisponible.');
        }

        ctx.drawImage(source, 0, 0);

        const blob = await new Promise((resolve, reject) => {

            canvas.toBlob(
                result => {
                    if (result && result.type === 'image/webp') {
                        resolve(result);
                    } else {
                        reject(new Error('Compression WebP impossible.'));
                    }
                },
                'image/webp',
                quality
            );

        });

        // Conserver l'original si la compression est inutile
        if (blob.size >= file.size) {
            return file;
        }

        const filename =
            file.name.replace(/\.[^.]+$/, '') + '.webp';

        console.log(
            `Original : ${(file.size / 1024).toFixed(2)} Ko`
        );

        console.log(
            `Compressé : ${(blob.size / 1024).toFixed(2)} Ko`
        );

        console.log(
            `Réduction : ${(
                (1 - blob.size / file.size) * 100
            ).toFixed(2)} %`
        );

        return new File([blob], filename, {
            type: 'image/webp',
            lastModified: Date.now()
        });

    } catch (error) {

        // Ne pas empêcher l'enregistrement du souvenir
        console.warn(
            'Compression impossible. Utilisation de l’original.',
            error
        );

        return file;

    } finally {

        if (bitmap && typeof bitmap.close === 'function') {
            bitmap.close();
        }

        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }

        if (canvas) {
            canvas.width = 0;
            canvas.height = 0;
        }

    }
}

/* =========================
   APERÇU DES PHOTOGRAPHIES
========================= */

function releasePreview() {

    if (previewUrl) {

        URL.revokeObjectURL(previewUrl);

        previewUrl = null;

    }

}


function initializePhotoPreview() {

    const input = document.getElementById('memory-image');

    const preview = document.getElementById('photo-preview');

    if (!input || !preview) return;


    input.addEventListener('change', () => {

        releasePreview();

        preview.hidden = true;

        preview.removeAttribute('src');

        status.textContent = '';
        status.className = '';

        const file = input.files[0];

        if (!file) return;


        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];


        if (!allowedTypes.includes(file.type)) {

            status.textContent =
                'Choisis une photographie JPG, PNG ou WebP.';

            status.className = 'error';

            input.value = '';

            return;

        }


        if (file.size > 10 * 1024 * 1024) {

            status.textContent =
                'La photographie dépasse la limite de 10 Mo.';

            status.className = 'error';

            input.value = '';

            return;

        }


        previewUrl = URL.createObjectURL(file);

        preview.src = previewUrl;

        preview.hidden = false;

    });

}


/* =========================
   CHANGEMENT DE TYPE
========================= */

choices.forEach(choice => {

    choice.addEventListener('click', () => {

        const nextType = choice.dataset.type;

        if (nextType === currentType) return;

        const hasContent = [...form.elements].some(field => {

            if (field.type === 'checkbox') return false;

            if (field.type === 'file') {

                return field.files.length > 0;

            }

            return ['text', 'date', 'textarea']
                .includes(field.type)
                && field.value.trim() !== '';

        });


        if (hasContent) {

            const confirmed = window.confirm(
                'Changer de type effacera le brouillon actuel. Continuer ?'
            );

            if (!confirmed) return;

        }


        renderForm(nextType);

    });

});


/* =========================
   SOUMISSION TEMPORAIRE
========================= */

form.addEventListener('submit', async event => {

    event.preventDefault();

    if (isSubmitting) return;

    const data = new FormData(form);
    const image = data.get('image');

    const memory = {
        id: crypto.randomUUID(),
        type: currentType,
        title: String(data.get('title') ?? '').trim(),
        content: String(data.get('content') ?? '').trim(),
        date: data.get('date') || null,
        location: data.get('location') || null,
        author: String(data.get('author') ?? '').trim() || null,
        surprise: data.has('surprise'),
        addToUniverse: data.has('addToUniverse'),
        image: image instanceof File && image.size > 0
            ? image
            : null
    };

    // ========================================
    // VALIDATION
    // ========================================

    if (!memory.title || !memory.content) {

        status.textContent =
            'Il manque quelques mots à ton souvenir.';

        status.className = 'error';

        return;
    }

    if (memory.type === 'poetry' && !memory.author) {

        status.textContent =
            "Ajoute le nom de l'auteur.";

        status.className = 'error';

        return;
    }

    if (memory.type === 'photo' && !memory.image) {

        status.textContent =
            'Ajoute une photographie à ton souvenir.';

        status.className = 'error';

        return;
    }

    // ========================================
    // SUBMISSION
    // ========================================

    const submitButton =
        form.querySelector('button[type="submit"]');

    const submitLabel =
        document.getElementById('submit-label');

    const originalLabel = submitLabel.textContent;

    isSubmitting = true;

    submitButton.disabled = true;

    choices.forEach(choice => {
        choice.disabled = true;
    });

    submitLabel.textContent = 'Enregistrement...';

    status.className = '';

    status.textContent =
        'Nous préservons ton souvenir...';

    try {

    if (memory.image) {

        status.textContent =
            'Nous optimisons ta photographie...';

        memory.image = await compressImage(memory.image);

    }

    status.textContent =
        'Nous préservons ton souvenir...';

    await createMemory(memory);

    renderForm(memory.type);

        status.className = 'success';

        status.textContent =
            'Un nouveau fragment de notre infini ♡';

    } catch (error) {

        console.error('Erreur de sauvegarde :', error);

        status.className = 'error';

        status.textContent =
    `Erreur : ${error.message || String(error)}`;

    } finally {

        isSubmitting = false;

        submitButton.disabled = false;

        choices.forEach(choice => {
            choice.disabled = false;
        });

        submitLabel.textContent = originalLabel;

    }

});


/* =========================
   INITIALISATION
========================= */

renderForm('star');
