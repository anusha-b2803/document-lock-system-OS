/* js/lockManager.js */

class LockManager {
    constructor() {
        this.locks = {
            1: { status: 'AVAILABLE', lockedBy: null, title: "Section 1 – Introduction to Synchronisation", content: "" },
            2: { status: 'AVAILABLE', lockedBy: null, title: "Section 2 – Distributed Deadlocks & Mutual Exclusion", content: "" }
        };
    }

    addSection(title = "New Distributed Section", content = "") {
        const id = Object.keys(this.locks).length + 1;
        this.locks[id] = { 
            status: 'AVAILABLE', 
            lockedBy: null, 
            title: title + " " + id, 
            content: content 
        };
        return id;
    }

    acquireLock(sectionId, user) {
        const lock = this.locks[sectionId];
        if (!lock) return { success: false };

        if (lock.status === 'LOCKED') {
            if (lock.lockedBy.id === user.id) return { success: true, holder: lock.lockedBy };
            return { success: false, holder: lock.lockedBy };
        }

        lock.status = 'LOCKED';
        lock.lockedBy = user;
        return { success: true, holder: user };
    }

    releaseLock(sectionId, user) {
        const lock = this.locks[sectionId];
        if (!lock || lock.status === 'AVAILABLE') return true;

        if (lock.lockedBy.id === user.id || user.id === 'force') {
            lock.status = 'AVAILABLE';
            lock.lockedBy = null;
            return true;
        }
        return false;
    }

    getLockState(sectionId) {
        return this.locks[sectionId];
    }

    updateContent(sectionId, content) {
        if (this.locks[sectionId]) this.locks[sectionId].content = content;
    }

    updateTitle(sectionId, title) {
        if (this.locks[sectionId]) this.locks[sectionId].title = title;
    }

    getStats() {
        const total = Object.keys(this.locks).length;
        const locked = Object.values(this.locks).filter(l => l.status === 'LOCKED').length;
        return { total, locked, available: total - locked };
    }
}

window.lockManager = new LockManager();
