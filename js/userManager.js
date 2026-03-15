/* js/userManager.js */

class UserManager {
    constructor() {
        this.users = [
            { id: 'A', name: 'User A', color: '#10b981' },
            { id: 'B', name: 'User B', color: '#f59e0b' },
            { id: 'C', name: 'User C', color: '#38bdf8' }
        ];
        this.currentUserIndex = 0;
    }

    getCurrentUser() {
        return this.users[this.currentUserIndex];
    }

    switchUser(userId) {
        const index = this.users.findIndex(u => u.id === userId);
        if (index !== -1) {
            this.currentUserIndex = index;
            return this.users[index];
        }
        return null;
    }

    getAllUsers() {
        return this.users;
    }
}

// Export for use in other scripts
window.userManager = new UserManager();
