/* js/uiController.js */

class UIController {
    constructor() {
        this.logList = document.getElementById('log-list');
        this.currentUserDisplay = document.getElementById('current-user-name');
        this.statTotal = document.getElementById('stat-total');
        this.statLocked = document.getElementById('stat-locked');
        this.statAvailable = document.getElementById('stat-available');
        this.appContainer = document.querySelector('.app-container');
        this.editorSections = document.getElementById('editor-sections');
        
        this.modal = document.getElementById('deadlock-modal');
        this.stepsList = document.getElementById('deadlock-steps-list');
        this.themeIcon = document.getElementById('theme-icon');
        this.solveSteps = document.getElementById('rollback-steps-container');
    }

    addLog(message, type = 'system') {
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerHTML = `<span class="log-time">${time}</span> ${message}`;
        this.logList.appendChild(entry);
        this.logList.scrollTop = this.logList.scrollHeight;
    }

    clearLogs() {
        if (this.logList) this.logList.innerHTML = "";
    }

    updateUserDisplay(user) {
        if (this.currentUserDisplay) this.currentUserDisplay.innerText = user.name;
    }

    renderSections(locks, currentUser) {
        Object.keys(locks).forEach(sectionId => {
            const lockState = locks[sectionId];
            let card = document.querySelector(`.section-card[data-section-id="${sectionId}"]`);
            
            // If doesn't exist, create it (Dynamic Allocation)
            if (!card) {
                this.renderNewSection(sectionId, lockState);
                card = document.querySelector(`.section-card[data-section-id="${sectionId}"]`);
            }

            const indicator = card.querySelector('.lock-indicator');
            const textarea = card.querySelector('.editor-textarea');
            const titleInput = card.querySelector('.section-title-input');
            const footerInfo = card.querySelector('.lock-holder-info');
            const lockBtn = card.querySelector('.btn-lock');

            card.classList.remove('available', 'locked-by-other', 'locked-by-you');

            if (textarea.value !== lockState.content && document.activeElement !== textarea) {
                textarea.value = lockState.content || "";
            }
            if (titleInput.value !== lockState.title && document.activeElement !== titleInput) {
                titleInput.value = lockState.title || "";
            }

            if (lockState.status === 'AVAILABLE') {
                card.classList.add('available');
                indicator.innerHTML = `<i class="fa-solid fa-unlock"></i> Available`;
                textarea.readOnly = true;
                titleInput.readOnly = true;
                textarea.placeholder = "Acquire lock to edit shared critical section...";
                footerInfo.innerText = "";
                lockBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Acquire Lock`;
            } 
            else if (lockState.status === 'LOCKED') {
                if (lockState.lockedBy.id === currentUser.id) {
                    card.classList.add('locked-by-you');
                    indicator.innerHTML = `<i class="fa-solid fa-lock"></i> Locked by You`;
                    textarea.readOnly = false;
                    titleInput.readOnly = false;
                    textarea.placeholder = "Start typing shared memory...";
                    footerInfo.innerText = `You hold the critical token.`;
                    lockBtn.innerHTML = `<i class="fa-solid fa-lock-open"></i> Release Lock`;
                } else {
                    card.classList.add('locked-by-other');
                    indicator.innerHTML = `<i class="fa-solid fa-user-lock"></i> Locked`;
                    textarea.readOnly = true;
                    titleInput.readOnly = true;
                    textarea.placeholder = `Locked by ${lockState.lockedBy.name}`;
                    footerInfo.innerText = `Held by: ${lockState.lockedBy.name}`;
                    lockBtn.innerHTML = `<i class="fa-solid fa-ban"></i> Access Blocked`;
                }
            }
        });
    }

    renderNewSection(id, lockState) {
        const card = document.createElement('div');
        card.className = "section-card available";
        card.setAttribute('data-section-id', id);
        card.innerHTML = `
            <div class="section-header">
                <div class="section-title">
                    <i class="fa-solid fa-chevron-right section-icon"></i>
                    <input type="text" class="section-title-input" value="${lockState.title}" readonly>
                    <i class="fa-solid fa-pencil edit-icon" title="Edit when lock is held"></i>
                </div>
                <div class="lock-indicator"><i class="fa-solid fa-unlock"></i> Available</div>
            </div>
            <div class="section-body">
                <textarea class="editor-textarea" placeholder="Acquire lock to edit shared critical section..." readonly></textarea>
            </div>
            <div class="section-footer">
                <span class="lock-holder-info"></span>
                <button class="btn btn-lock"><i class="fa-solid fa-lock"></i> Acquire Lock</button>
            </div>
        `;
        this.editorSections.appendChild(card);
    }

    updateStats(stats) {
        if (this.statTotal) this.statTotal.innerText = stats.total;
        if (this.statLocked) this.statLocked.innerText = stats.locked;
        if (this.statAvailable) this.statAvailable.innerText = stats.available;
    }

    toggleModal(show) {
        if (this.modal) {
            if (show) this.modal.classList.remove('hidden');
            else this.modal.classList.add('hidden');
        }
    }

    showSteps(show) {
        if (this.stepsList) {
            if (show) this.stepsList.classList.remove('hidden');
            else this.stepsList.classList.add('hidden');
        }
    }

    setStepActive(stepIndex) {
        const lis = this.stepsList.querySelectorAll('li');
        lis.forEach((li, idx) => {
            li.className = "";
            const icon = li.querySelector('i');
            const b = li.querySelector('span.badge');
            
            if (idx < stepIndex) {
                li.classList.add('completed');
                if(icon) icon.className = "fa-solid fa-circle-check";
                if(b) { b.innerText = "Done"; b.className = "badge"; }
            } else if (idx === stepIndex) {
                li.classList.add('active');
                if(icon) icon.className = "fa-solid fa-spinner fa-spin";
                if(b) { b.innerText = "Active"; b.className = "badge bad"; }
            } else {
                if(icon) icon.className = "fa-regular fa-circle";
                if(b) { b.innerText = "Pending"; b.className = "badge"; }
            }
        });
        const status = document.getElementById('sim-status');
        if(status) status.innerText = stepIndex === 4 || stepIndex === 3 ? "Deadlock" : "Running";
    }

    /* Solves Modal Step Updates */
    showSolveSteps(show) {
        if (this.solveSteps) {
            if (show) this.solveSteps.classList.remove('hidden');
            else this.solveSteps.classList.add('hidden');
        }
    }

    setSolveStepActive(stepIndex) {
        const lis = document.getElementById('rollback-steps-ol').querySelectorAll('li');
        lis.forEach((li, idx) => {
            li.className = "";
            const icon = li.querySelector('i');
            const b = li.querySelector('span.badge');
            
            if (idx < stepIndex) {
                li.classList.add('completed');
                if(icon) icon.className = "fa-solid fa-circle-check";
                if(b) b.innerText = "Done";
            } else if (idx === stepIndex) {
                li.classList.add('active');
                if(icon) icon.className = "fa-solid fa-spinner fa-spin";
                if(b) b.innerText = "Active";
            } else {
                if(icon) icon.className = "fa-regular fa-circle";
                if(b) b.innerText = "Pending";
            }
        });
    }

    toggleSidebar(side) {
        if (side === 'left') this.appContainer.classList.toggle('left-collapsed');
        if (side === 'right') this.appContainer.classList.toggle('right-collapsed');
    }

    toggleTheme(isLight) {
        if (isLight) {
            document.body.classList.add('light-mode');
            this.themeIcon.className = "fa-solid fa-moon";
        } else {
            document.body.classList.remove('light-mode');
            this.themeIcon.className = "fa-solid fa-sun";
        }
    }
}

window.uiController = new UIController();
