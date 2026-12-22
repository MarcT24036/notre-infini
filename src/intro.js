import './intro.css';

import { introScenes } from './intro-content.js';


/* =========================
   MOTEUR CINÉMATOGRAPHIQUE
========================= */

export function playIntro(scenes = introScenes) {

    return new Promise(resolve => {

        const intro = document.createElement('div');

        intro.id = 'cinematic-intro';

        intro.innerHTML = `
            <canvas id="intro-starfield"
                    aria-hidden="true"></canvas>

            <div class="intro-content">

                <p id="intro-text"></p>

            </div>
        `;

        document.body.appendChild(intro);

        document.body.classList.add('intro-playing');


        const canvas = document.getElementById(
            'intro-starfield'
        );

        const ctx = canvas.getContext('2d');

        const text = document.getElementById(
            'intro-text'
        );

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        let animationId;

        let sceneIndex = 0;

        let stars = [];

        let startTime = performance.now();


        /* =========================
           GÉNÉRATION DES ÉTOILES
        ========================= */

        function resizeCanvas() {

            canvas.width = window.innerWidth;

            canvas.height = window.innerHeight;

            stars = Array.from(
                { length: 350 },
                () => ({

                    x: Math.random() * canvas.width,

                    y: Math.random() * canvas.height,

                    radius: Math.random() * 1.5 + 0.2,

                    opacity: Math.random(),

                    phase: Math.random() * Math.PI * 2,

                    golden: Math.random() < 0.12

                })
            );

        }


        /* =========================
           ANIMATION DU CIEL
        ========================= */

        function animate(time) {

            const elapsed = time - startTime;

            const brightness = reducedMotion
                ? 1
                : Math.min(elapsed / 18000, 1);

            ctx.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );

            stars.forEach(star => {

                const twinkle = reducedMotion
                    ? 1
                    : 0.6 + Math.sin(
                        time * 0.001 + star.phase
                    ) * 0.4;

                ctx.globalAlpha =
                    brightness *
                    star.opacity *
                    twinkle;

                ctx.fillStyle = star.golden
                    ? '#d4b77e'
                    : '#fff5db';

                ctx.beginPath();

                ctx.arc(
                    star.x,
                    star.y,
                    star.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

            });

            ctx.globalAlpha = 1;

            animationId = requestAnimationFrame(animate);

        }


        /* =========================
           AFFICHAGE DES TEXTES
        ========================= */

        function showScene() {

            if (sceneIndex >= scenes.length) {

                finishIntro();

                return;

            }

            const scene = scenes[sceneIndex];

            text.textContent = scene.text;

            text.classList.toggle(
                'final-scene',
                sceneIndex === scenes.length - 1
            );

            requestAnimationFrame(() => {

                text.classList.add('visible');

            });

            setTimeout(() => {

                text.classList.remove('visible');

                setTimeout(() => {

                    sceneIndex++;

                    showScene();

                }, reducedMotion ? 0 : 1200);

            }, scene.duration);

        }


        /* =========================
           FIN DE L'INTRODUCTION
        ========================= */

        function finishIntro() {

            intro.classList.add('ending');

            setTimeout(() => {

                cancelAnimationFrame(animationId);

                window.removeEventListener(
                    'resize',
                    resizeCanvas
                );

                intro.remove();

                document.body.classList.remove(
                    'intro-playing'
                );

                resolve();

            }, reducedMotion ? 0 : 2500);

        }


        /* =========================
           INITIALISATION
        ========================= */

        resizeCanvas();

        window.addEventListener(
            'resize',
            resizeCanvas
        );

        animationId = requestAnimationFrame(animate);

        setTimeout(
            showScene,
            reducedMotion ? 0 : 1500
        );

    });

}