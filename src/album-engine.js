
/* =========================
   MOTEUR DE L'ALBUM
========================= */

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const MAX_ROTATION = 9;


/*
    Calcule une inclinaison naturelle
    comprise entre -9 et +9 degrés.
*/

export function generateRotation(index) {

    return Math.sin(index * GOLDEN_ANGLE)
        * MAX_ROTATION;
}


/*
    Prépare automatiquement les Polaroids.
*/

export function generatePolaroids(photos) {

    return photos.map((photo, index) => {

        return {
            ...photo,

            rotation: Number.isFinite(photo.rotation)
                ? photo.rotation
                : generateRotation(index)
        };

    });
}
