
/* =========================
   MOTEUR DU MANUSCRIT
========================= */

export class PoetryEngine {

    constructor(entries = []) {

        this.entries = [...entries];

        this.currentIndex = 0;
    }


    get totalEntries() {

        return this.entries.length;
    }


    get totalPages() {

        return this.totalEntries;
    }


    get totalSpreads() {

        return Math.ceil(this.totalPages / 2);
    }


    get currentSpread() {

        return Math.floor(this.currentIndex / 2) + 1;
    }


    get currentEntry() {

        return this.entries[this.currentIndex] ?? null;
    }


    get rightEntry() {

        return this.entries[this.currentIndex + 1] ?? null;
    }


    get leftPageNumber() {

        return this.currentIndex + 1;
    }


    get rightPageNumber() {

        return this.currentIndex + 2;
    }


    get canGoNext() {

        return this.currentIndex + 2 < this.totalEntries;
    }


    get canGoPrevious() {

        return this.currentIndex >= 2;
    }


    next() {

        if (!this.canGoNext) return false;

        this.currentIndex += 2;

        return true;
    }


    previous() {

        if (!this.canGoPrevious) return false;

        this.currentIndex -= 2;

        return true;
    }


    goTo(index) {

        if (!Number.isInteger(index)) return false;

        if (index < 0 || index >= this.totalEntries) {

            return false;
        }

        this.currentIndex = Math.floor(index / 2) * 2;

        return true;
    }


    addEntry(entry) {

        this.entries.push(entry);
    }

}
