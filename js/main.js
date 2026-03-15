/* js/main.js */

document.addEventListener('DOMContentLoaded', () => {
    const userManager = window.userManager;
    const lockManager = window.lockManager;
    const uiController = window.uiController;

    if (!userManager || !lockManager || !uiController) {
        console.error("Critical modules missing!");
        return;
    }

    let isSimulationRunning = false;

    // Initial View Render
    uiController.updateUserDisplay(userManager.getCurrentUser());
    uiController.updateStats(lockManager.getStats());
    uiController.renderSections(lockManager.locks, userManager.getCurrentUser());

    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle');
    let isLight = localStorage.getItem('theme') === 'light';
    uiController.toggleTheme(isLight);

    themeBtn.addEventListener('click', () => {
        isLight = !isLight;
        uiController.toggleTheme(isLight);
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });

    // Sidebar Toggles
    document.addEventListener('click', (e) => {
        const toggleLeft = e.target.closest('#toggle-left');
        const toggleRight = e.target.closest('#toggle-right');
        if (toggleLeft) uiController.toggleSidebar('left');
        if (toggleRight) uiController.toggleSidebar('right');
    });

    // User Switcher Context
    document.querySelectorAll('.user-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (isSimulationRunning) return; 

            const targetId = e.target.getAttribute('data-user');
            document.querySelectorAll('.user-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            const previousUser = userManager.getCurrentUser();
            const newUser = userManager.switchUser(targetId);

            if (newUser) {
                uiController.updateUserDisplay(newUser);
                uiController.addLog(`Context Switch: ${previousUser.name} -> ${newUser.name}`, 'system');
                uiController.renderSections(lockManager.locks, newUser);
            }
        });
    });

    // --- EVENT DELEGATION FOR LOCKS (Supports Add Section) ---
    document.addEventListener('click', (e) => {
        if (isSimulationRunning) return;

        const btnLock = e.target.closest('.btn-lock:not(#btn-add-section):not(.solve-btn)');
        if (btnLock) {
            const card = btnLock.closest('.section-card');
            const sectionId = card.getAttribute('data-section-id');
            const currentUser = userManager.getCurrentUser();
            const lockState = lockManager.getLockState(sectionId);

            if (lockState.status === 'AVAILABLE') {
                const result = lockManager.acquireLock(sectionId, currentUser);
                if (result.success) {
                    uiController.addLog(`Lock ACQUIRED on Section ${sectionId} by ${currentUser.name}`, 'lock-acquired');
                } else {
                    uiController.addLog(`Lock DENIED on Section ${sectionId} for ${currentUser.name} (Held by ${result.holder.name})`, 'lock-denied');
                }
            } 
            else if (lockState.status === 'LOCKED') {
                if (lockState.lockedBy.id === currentUser.id) {
                    const success = lockManager.releaseLock(sectionId, currentUser);
                    if (success) {
                        uiController.addLog(`Lock RELEASED on Section ${sectionId} by ${currentUser.name}`, 'lock-released');
                    }
                } else {
                    uiController.addLog(`Access Violation: ${currentUser.name} cannot release lock held by ${lockState.lockedBy.name}`, 'lock-denied');
                }
            }

            uiController.renderSections(lockManager.locks, currentUser);
            uiController.updateStats(lockManager.getStats());
        }
    });

    // Textarea input Delegation
    document.addEventListener('input', (e) => {
        if (isSimulationRunning) return;
        const textarea = e.target.closest('.editor-textarea');
        const titleInput = e.target.closest('.section-title-input');

        if (textarea) {
            const card = textarea.closest('.section-card');
            const sectionId = card.getAttribute('data-section-id');
            lockManager.updateContent(sectionId, textarea.value);
        }

        if (titleInput) {
            const card = titleInput.closest('.section-card');
            const sectionId = card.getAttribute('data-section-id');
            lockManager.updateTitle(sectionId, titleInput.value);
        }
    });

    // Edit Icon Focus triggering delegation
    document.addEventListener('click', (e) => {
        const editIcon = e.target.closest('.edit-icon');
        if (editIcon) {
            const card = editIcon.closest('.section-card');
            if (card.classList.contains('locked-by-you')) {
                const input = card.querySelector('.section-title-input');
                if (input) {
                    input.focus();
                    uiController.addLog("Context: Focusing title critical section buffer.");
                }
            } else {
                uiController.addLog("Access Denied: Must hold mutex to edit headers metadata.", "lock-denied");
            }
        }
    });

    // --- DYNAMIC RESOURCE ALLOCATION (Add Section) ---
    const addSectionBtn = document.getElementById('btn-add-section');
    if (addSectionBtn) {
        addSectionBtn.addEventListener('click', () => {
            if (isSimulationRunning) return;
            const id = lockManager.addSection();
            uiController.addLog(`Dynamic Allocation: Allocated Resource Section ${id}`, 'system');
            
            // Re-render includes adding to DOM view grid node lists setup frame.
            uiController.renderSections(lockManager.locks, userManager.getCurrentUser());
            uiController.updateStats(lockManager.getStats());
        });
    }

    /* --- DEADLOCK SIMULATION & SLOW ROLLBACK LAB --- */

    const deadlockBtn = document.getElementById('btn-deadlock-lab');
    const resetBtn = document.getElementById('btn-reset-simulator');
    const closeModalBtn = document.getElementById('btn-close-modal');
    const rollbackBtn = document.getElementById('btn-rollback');

    deadlockBtn.addEventListener('click', () => {
        if (isSimulationRunning) return;
        isSimulationRunning = true;
        
        uiController.showSteps(true);
        uiController.showSolveSteps(false); // reset modal solves view
        
        uiController.addLog("Starting automated Deadlock Simulation...", 'system');

        // Reset state
        Object.keys(lockManager.locks).forEach(id => lockManager.releaseLock(id, {id: 'force'}));
        uiController.renderSections(lockManager.locks, userManager.getCurrentUser());

        let step = 0;
        const interval = setInterval(() => {
            uiController.setStepActive(step);

            if (step === 0) {
                const userA = userManager.users[0];
                lockManager.acquireLock(1, userA);
                lockManager.updateContent(1, "Proc A: Writing memory segment contents...\n[Critical Section Lock Active]");
                lockManager.updateTitle(1, "S1 - Thread Safety Docs");
                uiController.addLog("Proc A: Acquired Lock on Section 1 & Typed.", "lock-acquired");
            } 
            else if (step === 1) {
                const userB = userManager.users[1];
                lockManager.acquireLock(2, userB);
                lockManager.updateContent(2, "Proc B: Appending distributed logs data nodes...\n[Address 0x2A1 buffered]");
                lockManager.updateTitle(2, "S2 - Mutual Exclusion Docs");
                uiController.addLog("Proc B: Acquired Lock on Section 2 & Typed.", "lock-acquired");
            } 
            else if (step === 2) {
                uiController.addLog("Proc A: Requests Section 2 (Held by B). Wait-Queue blocked.", "lock-denied");
            } 
            else if (step === 3) {
                uiController.addLog("Proc B: Requests Section 1 (Held by A). Circular Wait loop formed!", "lock-denied");
                
                clearInterval(interval);
                isSimulationRunning = false;
                
                setTimeout(() => {
                    uiController.toggleModal(true);
                }, 800);
            }

            uiController.renderSections(lockManager.locks, userManager.getCurrentUser());
            uiController.updateStats(lockManager.getStats());
            step++;
        }, 1200); 
    });

    // Solve Deadlock via SLOW Preemption Rollback
    if (rollbackBtn) {
        rollbackBtn.addEventListener('click', () => {
            uiController.showSolveSteps(true);
            rollbackBtn.disabled = true; // prevent double click
            
            let solveStep = 0;
            uiController.addLog("Initiating Slow Preemption Rollback Strategy...", 'system');

            const solveInterval = setInterval(() => {
                uiController.setSolveStepActive(solveStep);

                if (solveStep === 0) {
                    uiController.addLog("Preemption: Releasing Section 2 from Proc B (Rollback)...", "system");
                    lockManager.releaseLock(2, {id: 'force'}); // force release
                    uiController.renderSections(lockManager.locks, userManager.getCurrentUser());
                    uiController.updateStats(lockManager.getStats());
                } 
                else if (solveStep === 1) {
                    uiController.addLog("Allocation: Assigning Section 2 back to Proc A...", "system");
                    const userA = userManager.users[0];
                    lockManager.acquireLock(2, userA);
                    uiController.renderSections(lockManager.locks, userManager.getCurrentUser());
                    uiController.updateStats(lockManager.getStats());
                } 
                else if (solveStep === 2) {
                    uiController.addLog("Proc A: Completed cycles. Simulation state Safe.", "lock-acquired");
                    clearInterval(solveInterval);
                    rollbackBtn.disabled = false;
                    
                    setTimeout(() => {
                        uiController.toggleModal(false);
                        uiController.showSteps(false); // finish lab
                    }, 1000);
                }

                solveStep++;
            }, 1800); // 1.8s delay per step slow iterate trace analysis
        });
    }

    closeModalBtn.addEventListener('click', () => {
        uiController.toggleModal(false);
    });

    resetBtn.addEventListener('click', () => {
        if(isSimulationRunning) return;
        uiController.showSteps(false);
        Object.keys(lockManager.locks).forEach(id => {
            lockManager.releaseLock(id, {id: 'force'});
            lockManager.updateContent(id, ""); // Clear content
        });
        uiController.clearLogs();
        uiController.addLog("Simulation state and contents reset.", "system");
        uiController.renderSections(lockManager.locks, userManager.getCurrentUser());
        uiController.updateStats(lockManager.getStats());
    });

    uiController.addLog("Simulation Engine started successfully.");
});
