
/* =========================
   NOTRE INFINI
   Moteur de constellation
========================= */

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/*
    Génère des positions selon une spirale dorée.
    Les étoiles existantes conservent leur position.
*/

export function generatePositions(memories) {

    return memories.map((memory, index) => {

        const angle = index * GOLDEN_ANGLE;
        const radius = 65 * Math.sqrt(index);

        return {
            ...memory,
            x: Number.isFinite(memory.x)
                ? memory.x
                : Math.cos(angle) * radius,

            y: Number.isFinite(memory.y)
                ? memory.y
                : Math.sin(angle) * radius
        };
    });
}


/*
    Calcule la distance entre deux étoiles.
*/

export function getDistance(first, second) {

    return Math.hypot(
        second.x - first.x,
        second.y - first.y
    );
}


/*
    Relie chaque étoile à une ou deux
    étoiles précédentes parmi les plus proches.
*/

export function generateConnections(stars) {

    const connections = [];

    stars.forEach((star, index) => {

        const nearestStars = stars
            .slice(0, index)
            .map(other => ({
                id: other.id,
                distance: getDistance(star, other)
            }))
            .sort((a, b) => a.distance - b.distance)
            .slice(0, index % 3 === 0 ? 2 : 1);

        nearestStars.forEach(neighbor => {

            connections.push([
                star.id,
                neighbor.id
            ]);
        });
    });

    return connections;
}


/*
    Détermine les limites de l'univers.
*/

export function getUniverseBounds(stars) {

    const padding = 100;

    if (stars.length === 0) {
        return {
            minX: -padding,
            minY: -padding,
            width: padding * 2,
            height: padding * 2
        };
    }

    const xs = stars.map(star => star.x);
    const ys = stars.map(star => star.y);

    const minX = Math.min(...xs) - padding;
    const maxX = Math.max(...xs) + padding;

    const minY = Math.min(...ys) - padding;
    const maxY = Math.max(...ys) + padding;

    return {
        minX,
        minY,
        width: maxX - minX,
        height: maxY - minY
    };
}
